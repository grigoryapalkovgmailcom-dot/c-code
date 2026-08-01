import "./index.css";
import { Composition } from "remotion";
import { totalFrames } from "./edit/beats";
import { FPS, HEIGHT, WIDTH } from "./edit/config";
import { Edit } from "./edit/Edit";

export const RemotionRoot: React.FC = () => {
  return (
    <Composition
      id="Edit"
      component={Edit}
      // длина считается из сетки битов, а не задаётся руками
      durationInFrames={totalFrames()}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
    />
  );
};
