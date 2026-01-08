
export enum View {
  Calibration = 'CALIBRATION',
  Dashboard = 'DASHBOARD',
  Magnifier = 'MAGNIFIER',
  IlluminateAI = 'ILLUMINATE_AI',
  TextEnhancer = 'TEXT_ENHANCER',
  VoiceReader = 'VOICE_READER',
  EyeExercises = 'EYE_EXERCISES',
  VisionAcuityTest = 'VISION_ACUITY_TEST',
  Chatbot = 'CHATBOT',
  ComplexQueryAI = 'COMPLEX_QUERY_AI',
  FastAI = 'FAST_AI',
  Settings = 'SETTINGS',
  Auth = 'AUTH', // New authentication view
}

export enum ReadingMode {
  None = 'NONE',
  Sepia = 'SEPIA',
  Grayscale = 'GRAYSCALE',
  Invert = 'INVERT',
}

export enum Voice {
  Kore = 'Kore',
  Puck = 'Puck',
  Zephyr = 'Zephyr',
  Fenrir = 'Fenrir',
}

export enum ColorBlindMode {
  None = 'NONE',
  Protanopia = 'PROTANOPIA', // Red-green blindness, lacking red cones
  Deuteranopia = 'DEUTERANOPIA', // Red-green blindness, lacking green cones
  Tritanopia = 'TRITANOPIA', // Blue-yellow blindness, lacking blue cones
}

export interface Settings {
  fontSize: number;
  fontWeight: number;
  letterSpacing: number; // in em
  lineHeight: number; // multiplier
  brightness: number;
  readingMode: ReadingMode;
  voice: Voice;
  colorBlindMode: ColorBlindMode; // New setting for color blind mode
  themeMode: 'LIGHT' | 'DARK'; // Replaces rgbTexture for Day/Night mode
  visualAidStrength: number; // New setting for global visual adjustment
  bgUrl: string; // New dynamic background URL
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
