import './styles.css';
import { SoundEngine } from './audio/soundEngine';
import { loadProfile, saveProfile } from './game/profile';
import { RoomController } from './game/roomController';
import type { PlayerProfile } from './game/types';
import { ArenaScene } from './scene/arenaScene';
import { GameHUD } from './ui/hud';

function bootstrap() {
  const sceneRoot = document.getElementById('scene-root')!;
  const uiRoot = document.getElementById('ui-root')!;

  let profile: PlayerProfile = loadProfile();

  const sound = new SoundEngine();
  sound.enabled = profile.soundEnabled;
  sound.volume = profile.volume;

  const arena = new ArenaScene(sceneRoot);
  arena.setFoilSkin(profile.foilSkin);

  let hud: GameHUD;

  const room = new RoomController({
    onState: (state) => hud.setState(state),
    onEvent: (type, data) => hud.handleEvent(type, data),
    onToast: (msg, tone) => hud.toast(msg, tone),
    profileGetter: () => profile
  });

  hud = new GameHUD({
    root: uiRoot,
    room,
    arena,
    sound,
    getProfile: () => profile,
    onProfileChange: (next) => {
      profile = next;
      saveProfile(profile);
    }
  });

  // Auto-join friend's live room from share link ?room=ABCD!
  const params = new URLSearchParams(window.location.search);
  const autoRoom = params.get('room');
  if (autoRoom) {
    hud.toast(`Joining live room ${autoRoom.toUpperCase()}...`, 'info');
    room.joinOnlineRoom(autoRoom);
  }
}

bootstrap();
