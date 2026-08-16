// Sound Effects Manager

const SOUNDS = {
  BEEP_23: "/audio/Sound_Ideas,_TELEMETRY_-_SHORT_ELECTRONIC_COMPUTER_FUNCTION_BEEP_23.oga",
  BEEP_28: "/audio/Sound_Ideas,_TELEMETRY_-_SHORT_ELECTRONIC_COMPUTER_FUNCTION_BEEP_28.oga"
};

// Create audio elements for each sound
let audioElements = {};
let soundsInitialized = false;
let buttonSoundsInitialized = false;

function initSounds() {
  if (soundsInitialized && Object.keys(audioElements).length === Object.keys(SOUNDS).length) {
    return;
  }

  console.log('🔧 Initializing sounds...');
  // Clear existing audio elements
  Object.values(audioElements).forEach(audio => {
    if (audio) {
      audio.pause();
      audio.src = "";
    }
  });
  audioElements = {};
  
  // Create new audio elements for each sound
  Object.keys(SOUNDS).forEach(key => {
    const audio = new Audio();
    audio.src = SOUNDS[key];
    audio.preload = "auto";
    audioElements[key] = audio;
    console.log(`  ✅ ${key} loaded: ${SOUNDS[key]}`);
  });
  
  soundsInitialized = true;
  console.log('🔧 Sounds initialization complete');
}

function playSound(soundKey) {
  // Ensure sounds are initialized
  if (!soundsInitialized) {
    initSounds();
  }
  
  if (!audioElements[soundKey]) {
    console.warn(`Sound ${soundKey} not found`);
    return;
  }

  const audio = audioElements[soundKey];
  
  // Stop and reset current playback
  audio.currentTime = 0;
  
  // Ensure volume is not muted
  audio.muted = false;
  audio.volume = 1.0;
  
  // Play the sound
  console.log(`🔊 Playing ${soundKey}: ${audio.src}`);
  const playPromise = audio.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        console.log(`✅ ${soundKey} playing`);
      })
      .catch(err => {
        console.error(`❌ Play failed for ${soundKey}: ${err.name} - ${err.message}`);
      });
  }
}

// Initialize button click listeners
function initButtonSounds() {
  if (buttonSoundsInitialized) return;

  console.log('🔧 Attaching button click listeners...');
  document.addEventListener("click", handleButtonClick);
  buttonSoundsInitialized = true;
  console.log('🔧 Button sound listeners attached');
}

function handleButtonClick(event) {
  // Handle <button> elements OR <a> tags with "button" class OR nav links
  let clickElement = event.target.closest("button");
  
  if (!clickElement) {
    // Check for <a> tags with button class
    const link = event.target.closest("a.button");
    if (link) {
      clickElement = link;
    }
  }
  
  if (!clickElement) {
    // Check for nav links (a inside nav)
    const navLink = event.target.closest("nav a");
    if (navLink) {
      clickElement = navLink;
    }
  }
  
  if (clickElement) {
    // Skip unlock editor button - it gets BEEP_23
    if (clickElement.id === "unlock-editor") {
      console.log(`🔘 Unlock Editor clicked - playing BEEP_23`);
      playSound("BEEP_23");
    } else {
      console.log(`🔘 Button clicked: "${clickElement.textContent.trim()}" - playing BEEP_28`);
      playSound("BEEP_28");
    }
  }
}

// Initialize sounds when DOM is ready or if already loaded
if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initSounds();
    initButtonSounds();
  });
} else {
  // Already loaded - initialize immediately
  initSounds();
  initButtonSounds();
}
