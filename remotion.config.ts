import {Config} from '@remotion/cli/config';

Config.setVideoImageFormat('jpeg');
Config.setCodec('h264');
Config.setCrf(18);

// staticFile('sfx/whoosh.wav') resolves to assets/sfx/whoosh.wav
Config.setPublicDir('assets');
