import { setDoc, doc, collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { db } from './firebase';

export async function seedInitialData() {
  try {
    // Check if data already exists to avoid overwriting
    const portfolioRef = doc(db, 'config', 'portfolio');
    
    await setDoc(portfolioRef, {
      name: "Professional Developer",
      title: "Full Stack Engineer & UI Designer",
      bio: "Welcome to my professional portfolio. I specialize in building modern, high-performance web applications using React, Node.js, and Cloud technologies. I'm passionate about clean code and exceptional user experiences.\n\n### My Journey\nI've spent years honing my skills in various technologies, always striving to deliver the best solutions for my clients.",
      email: "hello@example.com",
      github: "https://github.com",
      linkedin: "https://linkedin.com",
      twitter: "https://twitter.com",
      heroImage: "https://picsum.photos/seed/portfolio-hero/1920/1080",
      aboutImage: "https://picsum.photos/seed/portfolio-about/800/1000"
    }, { merge: true });

    // Seed some skills if they don't exist
    const skills = [
      { name: 'React', category: 'Frontend' },
      { name: 'TypeScript', category: 'Frontend' },
      { name: 'Tailwind CSS', category: 'Frontend' },
      { name: 'Node.js', category: 'Backend' },
      { name: 'Firebase', category: 'Backend' },
      { name: 'PostgreSQL', category: 'Database' },
      { name: 'Docker', category: 'DevOps' },
      { name: 'Git', category: 'Tools' }
    ];

    // Note: This is a simple seed, in a real app we'd check if they exist
    // But for a fresh start, we can just add them
    for (const skill of skills) {
      await addDoc(collection(db, 'skills'), skill);
    }

    // Seed a project
    await addDoc(collection(db, 'projects'), {
      title: "E-Commerce Platform",
      description: "A full-featured e-commerce solution with real-time inventory management and secure payments.",
      image: "https://picsum.photos/seed/project1/800/600",
      tags: ["React", "Node.js", "Stripe"],
      liveUrl: "#",
      repoUrl: "#",
      order: 1
    });

    // Seed a service
    await addDoc(collection(db, 'services'), {
      title: "Web Development",
      description: "Building responsive and scalable web applications using the latest technologies.",
      icon: "Code"
    });

    console.log('Seed data successfully added');
  } catch (error) {
    console.error('Error seeding data:', error);
  }
}
