import "./index.css";
import { Composition } from "remotion";
import { CsLineups, TOTAL_FRAMES } from "./CsLineups";
import { VIDEO } from "./theme";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="CsLineups"
      component={CsLineups}
      durationInFrames={TOTAL_FRAMES}
      fps={VIDEO.fps}
      width={VIDEO.width}
      height={VIDEO.height}
    />
  );
};
