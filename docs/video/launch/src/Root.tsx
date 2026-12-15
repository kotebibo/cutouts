import { Composition } from "remotion";
import { FAN_FRAMES, FanClip, Launch, MAP_FRAMES, MapClip, TOTAL } from "./Launch";
import { FPS, H, W } from "./theme";

export function Root() {
  return (
    <>
      <Composition id="Launch" component={Launch} durationInFrames={TOTAL} fps={FPS} width={W} height={H} />
      <Composition id="FanClip" component={FanClip} durationInFrames={FAN_FRAMES} fps={FPS} width={1080} height={1080} />
      <Composition id="MapClip" component={MapClip} durationInFrames={MAP_FRAMES} fps={FPS} width={1080} height={1080} />
    </>
  );
}
