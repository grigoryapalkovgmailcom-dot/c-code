#!/usr/bin/env python3
"""Диалоговый ИИ-агент на Claude API: терминальный чат с историей и стримингом."""

from __future__ import annotations

import argparse
import json
import os
import sys
from datetime import datetime
from pathlib import Path

import anthropic

DEFAULT_MODEL = "claude-opus-5"
DEFAULT_SYSTEM = (
    "Ты — собеседник и помощник. Отвечай на языке пользователя, "
    "по существу и без лишних предисловий. Если чего-то не знаешь — так и скажи. "
    "Держи в голове контекст всего разговора."
)
MAX_TOKENS = 64000
MAX_CONTINUATIONS = 5


class C:
    """ANSI-коды. Отключаются, если вывод не в терминал."""

    enabled = sys.stdout.isatty()

    def __class_getitem__(cls, code: str) -> str:
        return code if cls.enabled else ""

    RESET = "\033[0m"
    DIM = "\033[2m"
    BOLD = "\033[1m"
    BLUE = "\033[34m"
    GREEN = "\033[32m"
    YELLOW = "\033[33m"
    RED = "\033[31m"


def paint(text: str, *codes: str) -> str:
    if not C.enabled:
        return text
    return "".join(codes) + text + C.RESET


class Agent:
    def __init__(
        self,
        model: str = DEFAULT_MODEL,
        system: str = DEFAULT_SYSTEM,
        effort: str = "medium",
        show_thinking: bool = False,
        web_search: bool = False,
    ) -> None:
        self.client = anthropic.Anthropic()
        self.model = model
        self.system = system
        self.effort = effort
        self.show_thinking = show_thinking
        self.web_search = web_search
        self.messages: list[dict] = []
        self.total_input = 0
        self.total_output = 0

    # --- параметры запроса -------------------------------------------------

    def _tools(self) -> list[dict]:
        if not self.web_search:
            return []
        return [{"type": "web_search_20260209", "name": "web_search"}]

    def _request_kwargs(self) -> dict:
        kwargs: dict = {
            "model": self.model,
            "max_tokens": MAX_TOKENS,
            # Кэшируем системный промпт: он неизменен на протяжении всего диалога.
            "system": [
                {
                    "type": "text",
                    "text": self.system,
                    "cache_control": {"type": "ephemeral"},
                }
            ],
            "messages": self.messages,
            "thinking": {
                "type": "adaptive",
                "display": "summarized" if self.show_thinking else "omitted",
            },
            "output_config": {"effort": self.effort},
        }
        tools = self._tools()
        if tools:
            kwargs["tools"] = tools
        return kwargs

    # --- один ход диалога --------------------------------------------------

    def ask(self, user_text: str) -> None:
        self.messages.append({"role": "user", "content": user_text})

        for _ in range(MAX_CONTINUATIONS):
            final = self._stream_turn()
            if final is None:  # прерывание — откатываем незавершённый ход
                self.messages.pop()
                return

            self.messages.append(
                {
                    "role": "assistant",
                    "content": [b.model_dump(exclude_none=True) for b in final.content],
                }
            )
            self.total_input += final.usage.input_tokens
            self.total_output += final.usage.output_tokens

            if final.stop_reason == "refusal":
                detail = getattr(final.stop_details, "explanation", None)
                print(paint(f"\n[модель отклонила запрос] {detail or ''}", C.RED))
                return
            # pause_turn: серверный инструмент упёрся в лимит итераций,
            # повторный запрос продолжает работу с того же места.
            if final.stop_reason != "pause_turn":
                return

        print(paint("\n[превышен лимит продолжений хода]", C.YELLOW))

    def _stream_turn(self):
        """Стримит один ответ модели. Возвращает Message или None при Ctrl-C."""
        printed_thinking = False
        try:
            with self.client.messages.stream(**self._request_kwargs()) as stream:
                for event in stream:
                    if event.type == "content_block_start":
                        block = event.content_block
                        if block.type == "thinking" and self.show_thinking:
                            print(paint("\n[размышления] ", C.DIM), end="", flush=True)
                            printed_thinking = True
                        elif block.type == "server_tool_use":
                            print(paint("\n[поиск в вебе…]", C.DIM), flush=True)
                    elif event.type == "content_block_delta":
                        delta = event.delta
                        if delta.type == "text_delta":
                            print(delta.text, end="", flush=True)
                        elif delta.type == "thinking_delta" and self.show_thinking:
                            print(paint(delta.thinking, C.DIM), end="", flush=True)
                    elif event.type == "content_block_stop" and printed_thinking:
                        print()
                        printed_thinking = False
                print()
                return stream.get_final_message()
        except KeyboardInterrupt:
            print(paint("\n[ответ прерван]", C.YELLOW))
            return None
        except anthropic.APIStatusError as e:
            print(paint(f"\n[ошибка API {e.status_code}] {e.message}", C.RED))
            return None
        except anthropic.APIConnectionError:
            print(paint("\n[нет связи с API — проверь сеть и повтори]", C.RED))
            return None

    # --- сохранение / загрузка --------------------------------------------

    def save(self, path: Path) -> None:
        path.write_text(
            json.dumps(
                {
                    "model": self.model,
                    "system": self.system,
                    "saved_at": datetime.now().isoformat(timespec="seconds"),
                    "messages": self.messages,
                },
                ensure_ascii=False,
                indent=2,
            ),
            encoding="utf-8",
        )

    def load(self, path: Path) -> None:
        data = json.loads(path.read_text(encoding="utf-8"))
        self.messages = data["messages"]
        self.system = data.get("system", self.system)
        self.model = data.get("model", self.model)


HELP = """\
Команды:
  /help            — эта справка
  /reset           — очистить историю разговора
  /system <текст>  — задать новый системный промпт (сбрасывает историю)
  /save <файл>     — сохранить диалог в JSON
  /load <файл>     — загрузить диалог из JSON
  /thinking        — показывать/скрывать размышления модели
  /search          — включить/выключить веб-поиск
  /effort <ур.>    — low | medium | high | xhigh | max
  /stats           — счётчик токенов за сессию
  /exit            — выход (или Ctrl-D)"""


def handle_command(agent: Agent, line: str) -> bool:
    """Возвращает False, если пора выходить."""
    cmd, _, arg = line[1:].partition(" ")
    arg = arg.strip()

    if cmd in ("exit", "quit", "q"):
        return False
    elif cmd == "help":
        print(HELP)
    elif cmd == "reset":
        agent.messages.clear()
        print(paint("История очищена.", C.DIM))
    elif cmd == "system":
        if not arg:
            print(paint(f"Текущий системный промпт:\n{agent.system}", C.DIM))
        else:
            agent.system = arg
            agent.messages.clear()
            print(paint("Системный промпт обновлён, история очищена.", C.DIM))
    elif cmd == "save":
        path = Path(arg or "dialog.json")
        agent.save(path)
        print(paint(f"Сохранено в {path}", C.DIM))
    elif cmd == "load":
        path = Path(arg or "dialog.json")
        if not path.exists():
            print(paint(f"Файл {path} не найден.", C.RED))
        else:
            agent.load(path)
            print(paint(f"Загружено {len(agent.messages)} сообщений из {path}", C.DIM))
    elif cmd == "thinking":
        agent.show_thinking = not agent.show_thinking
        print(paint(f"Размышления: {'вкл' if agent.show_thinking else 'выкл'}", C.DIM))
    elif cmd == "search":
        agent.web_search = not agent.web_search
        print(paint(f"Веб-поиск: {'вкл' if agent.web_search else 'выкл'}", C.DIM))
    elif cmd == "effort":
        if arg in ("low", "medium", "high", "xhigh", "max"):
            agent.effort = arg
            print(paint(f"Уровень усилий: {arg}", C.DIM))
        else:
            print(paint(f"Сейчас: {agent.effort}. Допустимо: low/medium/high/xhigh/max", C.RED))
    elif cmd == "stats":
        print(
            paint(
                f"Сообщений: {len(agent.messages)} | "
                f"токенов на вход: {agent.total_input} | на выход: {agent.total_output}",
                C.DIM,
            )
        )
    else:
        print(paint(f"Неизвестная команда: /{cmd}. Наберите /help", C.RED))
    return True


def main() -> int:
    parser = argparse.ArgumentParser(description="Диалоговый ИИ-агент на Claude API")
    parser.add_argument("--model", default=DEFAULT_MODEL, help="ID модели")
    parser.add_argument("--system", default=DEFAULT_SYSTEM, help="системный промпт")
    parser.add_argument(
        "--effort",
        default="medium",
        choices=["low", "medium", "high", "xhigh", "max"],
        help="глубина рассуждений и расход токенов",
    )
    parser.add_argument("--thinking", action="store_true", help="показывать размышления")
    parser.add_argument("--search", action="store_true", help="включить веб-поиск")
    parser.add_argument("--load", metavar="ФАЙЛ", help="продолжить сохранённый диалог")
    parser.add_argument("message", nargs="*", help="одиночный вопрос (без REPL)")
    args = parser.parse_args()

    if not (os.environ.get("ANTHROPIC_API_KEY") or os.environ.get("ANTHROPIC_AUTH_TOKEN")):
        print(
            paint("Не задан ANTHROPIC_API_KEY.", C.RED)
            + "\nЭкспортируйте ключ: export ANTHROPIC_API_KEY=sk-ant-...\n"
            "или войдите через `ant auth login` — SDK подхватит профиль сам.",
        )
        return 1

    agent = Agent(
        model=args.model,
        system=args.system,
        effort=args.effort,
        show_thinking=args.thinking,
        web_search=args.search,
    )

    if args.load:
        path = Path(args.load)
        if not path.exists():
            print(paint(f"Файл {path} не найден.", C.RED))
            return 1
        agent.load(path)
        print(paint(f"Загружено {len(agent.messages)} сообщений из {path}", C.DIM))

    # Одиночный вопрос из аргументов — отвечаем и выходим.
    if args.message:
        agent.ask(" ".join(args.message))
        return 0

    print(paint(f"Агент на {agent.model}. /help — команды, /exit — выход.", C.BOLD))

    while True:
        try:
            line = input(paint("\nВы: ", C.BOLD, C.BLUE)).strip()
        except (EOFError, KeyboardInterrupt):
            print()
            break

        if not line:
            continue
        if line.startswith("/"):
            if not handle_command(agent, line):
                break
            continue

        print(paint("\nАгент:", C.BOLD, C.GREEN))
        agent.ask(line)

    print(paint("Пока!", C.DIM))
    return 0


if __name__ == "__main__":
    sys.exit(main())
