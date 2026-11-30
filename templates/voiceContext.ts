import React from 'react';

// The voice clip playing under the current scene (set by ReelBuilder), so the stand-in host can lip-sync to it.
// `offset` = frames from the scene's start to the first sample of the clip.
export type SceneVoice = {src?: string; offset: number};
export const VoiceContext = React.createContext<SceneVoice>({offset: 0});
export const useSceneVoice = () => React.useContext(VoiceContext);
