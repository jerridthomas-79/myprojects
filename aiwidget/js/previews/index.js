// Registry: widget id -> preview module.
import * as filmLook from './film-look.js';
import * as toyBox from './toy-box.js';
import * as chibiAvatar from './chibi-avatar.js';
import * as moviePoster from './movie-poster.js';
import * as scrapbook from './scrapbook.js';
import * as eraSwap from './era-swap.js';
import * as youngerSelf from './younger-self.js';
import * as timeMachine from './time-machine.js';
import * as stickerCutout from './sticker-cutout.js';
import * as snowPortrait from './snow-portrait.js';
import * as photoToVideo from './photo-to-video.js';
import * as placeholder from './placeholder.js';

export const registry = {
  'film-look': filmLook,
  'toy-box': toyBox,
  'chibi-avatar': chibiAvatar,
  'movie-poster': moviePoster,
  'scrapbook': scrapbook,
  'era-swap': eraSwap,
  'younger-self': youngerSelf,
  'time-machine': timeMachine,
  'sticker-cutout': stickerCutout,
  'snow-portrait': snowPortrait,
  'photo-to-video': photoToVideo,
  'beat-morph': placeholder,
  'figure-pov': placeholder,
  'animal-jobs': placeholder,
  'dash-cam': placeholder,
  'fat-pet': placeholder,
  'before-after': placeholder,
  'photo-dump': placeholder,
  'childhood-compare': placeholder,
  'infographic-carousel': placeholder,
};
