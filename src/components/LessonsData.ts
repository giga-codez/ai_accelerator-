import { Lesson } from "../types";

export const BCI_LESSONS: Lesson[] = [
  {
    id: "les_1",
    title: "1. Brain Oscillations & EEG Rhythms",
    category: "Fundamentals",
    summary: "Understand the core frequency bands recorded on the scalp and where they originate.",
    equation: "f = \\frac{1}{T}",
    explanation: "Electroencephalography (EEG) records postsynaptic potentials from thousands of pyramidal neurons. We categorize these signals into specific frequency bands: Alpha (8-12 Hz, prominent over visual cortex during relaxation), Beta (13-30 Hz, motor execution/active thinking), and Mu (8-13 Hz, recorded over the motor cortex at rest, desynchronizing when moving or imagining movement).",
    challenge: {
      question: "Which EEG rhythm is recorded over the motor cortex (electrodes C3, Cz, C4) and suppresses when imagining physical movement?",
      options: [
        "Delta rhythm (0.5 - 4 Hz)",
        "Mu rhythm (8 - 13 Hz)",
        "Gamma rhythm (30 - 100 Hz)",
        "Theta rhythm (4 - 7 Hz)"
      ],
      correctIndex: 1,
      explanation: "The Mu rhythm (8-13 Hz) is centered over the motor cortex. When a subject engages in motor imagery (imagining movement), the Mu rhythm desynchronizes and its amplitude drops, which is the primary feature used for motor-imagery BCIs!"
    }
  },
  {
    id: "les_2",
    title: "2. Nyquist Theorem & Bandpass Filtering",
    category: "Signal Processing",
    summary: "Prevent signal aliasing and isolate relevant brain activity using digital filters.",
    equation: "f_s > 2 \\cdot f_{max}",
    explanation: "To convert analog scalp potentials to digital signals without losing information, your sampling rate (fs) must be more than twice the highest frequency component (fmax) present. Once digitized, we use Bandpass filters (e.g., a Butterworth filter) to isolate 8-30 Hz (where Mu and Beta rhythms sit) and a Notch filter centered at 50 Hz or 60 Hz to remove heavy environmental noise from the power grid.",
    challenge: {
      question: "If an EEG amplifier samples data at 250 Hz, what is the maximum signal frequency (Nyquist frequency) that can be theoretically reconstructed without aliasing?",
      options: [
        "250 Hz",
        "500 Hz",
        "125 Hz",
        "50 Hz"
      ],
      correctIndex: 2,
      explanation: "According to the Nyquist-Shannon sampling theorem, the maximum frequency that can be represented without aliasing is half the sampling rate: 250 Hz / 2 = 125 Hz."
    }
  },
  {
    id: "les_3",
    title: "3. Spectral Features via FFT",
    category: "Signal Processing",
    summary: "Translate brain activity from the time domain to the frequency domain to calculate power.",
    equation: "X(f) = \\int_{-\\infty}^{\\infty} x(t) e^{-i 2 \\pi f t} dt",
    explanation: "EEG signals fluctuate in microvolts over time. To find which brain rhythms are active, we apply the Fast Fourier Transform (FFT). FFT decomposes the complex waveform into individual sine and cosine waves, letting us calculate the Power Spectral Density (PSD). A high Alpha peak indicates relaxation, while a Mu power drop over C3 indicates imagined right-hand movement.",
    challenge: {
      question: "Why do we apply a windowing function (like a Hamming or Hanning window) to EEG epochs before computing the FFT?",
      options: [
        "To increase the speed of the Fast Fourier Transform calculation.",
        "To filter out high-frequency muscle artifacts automatically.",
        "To reduce spectral leakage caused by analyzing finite segments of continuous signals.",
        "To amplify the raw microvolts so they are easier to read."
      ],
      correctIndex: 2,
      explanation: "EEG segments (epochs) are finite. Performing FFT on a hard-cut segment assumes the signal repeats infinitely, causing discontinuities at the boundaries that show up as artificial frequencies (spectral leakage). Windowing smooths the boundaries to zero, preventing this leakage."
    }
  },
  {
    id: "les_4",
    title: "4. Spatial Filtering via Common Spatial Patterns (CSP)",
    category: "Machine Learning",
    summary: "Design spatial filters that maximize signal variance for one class while minimizing it for another.",
    equation: "w = \\arg\\max_w \\frac{w^T \\Sigma_1 w}{w^T \\Sigma_2 w}",
    explanation: "Because the skull attenuates electrical signals, electrode recordings suffer from poor spatial resolution (volume conduction). Common Spatial Patterns (CSP) is a mathematical algorithm that finds spatial combinations of electrodes (linear weights) that maximize the signal variance for Class 1 (e.g., imagining left hand movement) while minimizing it for Class 2 (imagining right hand movement). This maximizes classification accuracy.",
    challenge: {
      question: "What is the primary role of the Common Spatial Patterns (CSP) algorithm in motor-imagery brain-computer interfaces?",
      options: [
        "To clean ocular artifacts (blinks) from frontal electrodes.",
        "To map motor commands directly to the user's auditory cortex.",
        "To act as a spatial filter that maximizes discriminability between two motor-imagery classes.",
        "To compress the raw data so it fits on low-bandwidth Bluetooth connections."
      ],
      correctIndex: 2,
      explanation: "CSP is a highly effective spatial filter. By analyzing the covariance matrices of two imagery classes (e.g., Left vs Right hand), it discovers electrode weighting profiles that maximize signal variance for one class and minimize it for the other, making classification highly accurate."
    }
  }
];
