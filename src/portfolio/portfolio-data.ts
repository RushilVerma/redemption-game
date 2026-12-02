export interface ResumeExperience {
  organization: string;
  location: string;
  period: string;
  role: string;
  focus: string;
  highlights: readonly string[];
}

export interface ResumeData {
  name: string;
  location: string;
  email: string;
  phone: string;
  githubUrl: string;
  linkedinUrl: string;
  /** File name of the downloadable resume in `public/`, relative to the site root. */
  pdfPath: string;
  summary: string;
  education: { institution: string; degree: string; period: string; detail: string };
  skills: readonly { label: string; values: string }[];
  experience: readonly ResumeExperience[];
  awards: readonly string[];
}

export const resumeData: ResumeData = {
  name: 'Rushil Verma',
  location: 'Hyderabad, India',
  email: 'rushilverma07@gmail.com',
  phone: '+91 6269015625',
  githubUrl: 'https://github.com/RushilVerma',
  linkedinUrl: 'https://www.linkedin.com/in/rushil-verma-368400174/',
  pdfPath: 'Rushil_Verma_Resume_25112026.pdf',
  summary: 'Software engineer with 4+ years in C++ and on-device ML. I write and optimize OpenCL GPU kernels for neural-network inference on mobile and embedded GPUs, and root-cause accuracy and performance problems on device.',
  education: {
    institution: 'Maulana Azad National Institute of Technology, Bhopal',
    degree: 'B.Tech in Electronics and Communication Engineering',
    period: '2018 – 2022',
    detail: 'GPA: 8.24 / 10.0'
  },
  skills: [
    { label: 'Programming', values: 'C/C++, Python, OpenCL, JavaScript' },
    { label: 'GPU & inference', values: 'OpenCL kernel optimization, profiling, ONNX Runtime, TFLite delegates, TVM' },
    { label: 'AI / ML', values: 'Generative AI, LLMs, NLP, computer vision, quantization, TensorFlow, PyTorch, ONNX' },
    { label: 'Tools / cloud', values: 'Linux, Android, CMake, GoogleTest, Git, Docker, GCP, AWS EC2, ReactJS, Node.js' }
  ],
  experience: [
    {
      organization: 'Qualcomm',
      location: 'Hyderabad',
      period: 'February 2026 – Present',
      role: 'Senior Software Engineer',
      focus: 'GPU inference backend for mobile and embedded GPUs',
      highlights: [
        'Develops the OpenCL GPU backend of a production on-device AI inference SDK in C++.',
        'Enabled new neural-network operators in FP32, FP16 and INT variants with on-device GoogleTest suites.',
        'Tuned subgroup concurrency in 1x1 convolution kernels and debugged GPU correctness and performance issues on entry-level mobile GPUs.',
        'Built Python tools for kernel-stack diffs, per-layer timing and accuracy checks.'
      ]
    },
    {
      organization: 'Samsung R&D Institute Delhi',
      location: 'Noida',
      period: 'July 2022 – January 2026',
      role: 'Software Development Engineer',
      focus: 'Embedded ML and multimodal AI systems',
      highlights: [
        'Developed AI-driven Tizen services for food-recognition workflows on Samsung Smart Oven.',
        'Implemented food recognition, burn detection, cooking-stage and custom-classification models.',
        'Architected a multimodal AI assistant for Android interactive whiteboards.',
        'Engineered a C++/C# QR detection engine and optimized camera drivers for lower power and faster capture.'
      ]
    }
  ],
  awards: [
    'Best of Show Award, ISE 2025 – Samsung Interactive Display powered by AI Assistant',
    'Samsung Best Paper Award – Gesture-Speech Translator (2023) and Log Pattern Anomaly Detection (2025)',
    'Samsung Software Competency Test – Advanced & Professional Level'
  ]
};
