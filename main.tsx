import {StrictMode} from 'react';
import {createRoot} from 'react-dom/client';
import App from './App.tsx';
import './index.css';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { db } from './firebase';

// Initial seed data
const initialConfig = {
  siteName: "My Portfolio",
  name: "Professional Developer",
  title: "Full Stack Engineer & UI Designer",
  bio: "Welcome to my professional portfolio. I specialize in building modern, high-performance web applications using React, Node.js, and Cloud technologies. I'm passionate about clean code and exceptional user experiences.\n\n### My Journey\nI've spent years honing my skills in various technologies, always striving to deliver the best solutions for my clients.",
  email: "hello@example.com",
  github: "https://github.com",
  linkedin: "https://linkedin.com",
  twitter: "https://twitter.com",
  heroImage: "https://picsum.photos/seed/portfolio-hero/1920/1080",
  aboutImage: "https://picsum.photos/seed/portfolio-about/800/1000",
  socialLinks: [
    { platform: "GitHub", url: "https://github.com", icon: "Github" },
    { platform: "LinkedIn", url: "https://linkedin.com", icon: "Linkedin" },
    { platform: "Twitter", url: "https://twitter.com", icon: "Twitter" }
  ]
};

async function initializePortfolio() {
  console.log('Checking if portfolio needs initialization...');
  try {
    const portfolioRef = doc(db, 'config', 'portfolio');
    const portfolioSnap = await getDoc(portfolioRef);
    
    if (!portfolioSnap.exists()) {
      console.log('Portfolio config not found, seeding initial data...');
      await setDoc(portfolioRef, initialConfig);
      console.log('Portfolio initialized with default data');
    } else {
      console.log('Portfolio already initialized');
    }
  } catch (error) {
    console.error('Error initializing portfolio:', error);
  }
}

initializePortfolio();

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
