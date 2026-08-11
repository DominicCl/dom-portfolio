import React, { useState, useEffect } from 'react';

const PORTFOLIO_DATA = {
  trainer: {
    name: "Dominic Cloutier",
    class: "Computer Engineer",
    school: "McGill Univ '28 / Champlain '24",
    quest: "Full-Stack, ML, and Hardware Systems Engineering"
  },
  badges: [
    { 
      id: 1, 
      title: "Ericsson", 
      role: "Software Dev Intern (Jan - Aug 2026)", 
      desc: "Optimized GitLab CI/CD pipelines for 25% faster test execution, wrote over 200 Playwright tests increasing automation coverage by 20%, and streamlined workflows using custom Kiro CLI LLM agents." 
    },
    { 
      id: 2, 
      title: "Doc Clik", 
      role: "Software Dev Intern (May - Aug 2025)", 
      desc: "Built the Cypress test automation repository from scratch, resolved full-stack bugs, and developed automated mock data seeding scripts using Sequelize ORM." 
    },
  ],
  items: [
    { 
      id: 1, 
      name: "Laikn", 
      desc: "Carbon-aware VS Code extension (TypeScript) with a Go microservice on Google Cloud Run and a Ruby on Rails dashboard.", 
      link: "https://github.com/DominicCl/laikn-proxy" 
    },
    { 
      id: 2, 
      name: "Green Cattle", 
      desc: "Engineered a multimodal ML pipeline in PyTorch to predict cattle methane emissions by fusing computer vision features with 23 domain-specific dairy-science equations, served via an interactive Flask web application.", 
      link: "https://github.com/DominicCl/green-cattle" 
    },
    { 
      id: 3, 
      name: "Approx ML Accelerator", 
      desc: "Hardware architecture and machine learning acceleration implementation studies.", 
      link: "https://github.com/DominicCl/approx-ml-accelerator" 
    },
    { 
      id: 4, 
      name: "Mira", 
      desc: "AI-powered AR assistant built at CodeJam 15 using OpenCV, Whisper API, and Gemini API via a Flask backend.", 
      link: "https://github.com/jeremicna/mira" 
    },
    { 
      id: 5, 
      name: "Healthcare Assistant Chatbot", 
      desc: "AI medical diagnosis chatbot with sentence-transformer embeddings and a PyTorch feed-forward neural network (MAIS 202).", 
      link: "https://github.com/DominicCl/MAIS-202-Healthcare-Assistant-Chatbot" 
    },
    { 
      id: 6, 
      name: "Study Buddies", 
      desc: "Productivity Chrome extension featuring a virtual study buddy and cross-tab Pomodoro timers.", 
      link: "https://github.com/DominicCl/StudyBuddies" 
    }
  ]
};

const INTRO_DIALOGUE = [
  "This world is inhabited by an engineer named Dominic...",
  "Explore his experience, projects, and background below!",
  "Use the ARROW KEYS to move around the map!"
];

const PlayerSprite = ({ isWalking, direction }) => {
  const [frame, setFrame] = useState(0);

  useEffect(() => {
    let interval;
    if (isWalking) {
      interval = setInterval(() => {
        setFrame(prev => (prev + 1) % 4);
      }, 150); 
    } else {
      setFrame(0); 
    }
    return () => clearInterval(interval);
  }, [isWalking]);

  const dirMap = {
    down: 0,
    left: 33.33,
    right: 66.66,
    up: 100
  };

  const xPos = frame * 33.33;
  const yPos = dirMap[direction] || 0;

  return (
    <div className="relative w-[32px] h-[32px]">
      <div 
        className="absolute inset-0 z-10"
        style={{
          backgroundImage: 'url(/image_f000c8.png)',
          backgroundSize: '400% 400%', 
          backgroundPosition: `${xPos}% ${yPos}%`,
          imageRendering: 'pixelated'
        }}
      ></div>
    </div>
  );
};

const COLLISION_BOXES = [
  { x: 0, y: 0, w: 64, h: 384 },    
  { x: 448, y: 0, w: 64, h: 384 },  
  { x: 0, y: 0, w: 512, h: 56 },    
  { x: 0, y: 336, w: 512, h: 48 },  
  { x: 75, y: 60, w: 115, h: 80 },  
  { x: 315, y: 60, w: 100, h: 50 }, 
  { x: 93, y: 247, w: 120, h: 80 }, 
  { x: 340, y: 270, w: 100, h: 70 },
  { x: 235, y: 190, w: 42, h: 32 },
];

export default function App() {
  const [gameState, setGameState] = useState('intro'); 
  const [dialogueIndex, setDialogueIndex] = useState(0);
  const [activeTab, setActiveTab] = useState('trainer'); 
  
  const [playerPosition, setPlayerPosition] = useState({ x: 240, y: 140 });
  const [playerDirection, setPlayerDirection] = useState('down');
  const [isWalking, setIsWalking] = useState(false);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (gameState !== 'play') return;
      if (!['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      
      e.preventDefault();
      setIsWalking(true);

      let nextX = playerPosition.x;
      let nextY = playerPosition.y;
      const step = 6; 

      if (e.key === 'ArrowUp') { nextY -= step; setPlayerDirection('up'); }
      if (e.key === 'ArrowDown') { nextY += step; setPlayerDirection('down'); }
      if (e.key === 'ArrowLeft') { nextX -= step; setPlayerDirection('left'); }
      if (e.key === 'ArrowRight') { nextX += step; setPlayerDirection('right'); }

      nextX = Math.max(0, Math.min(512 - 32, nextX));
      nextY = Math.max(0, Math.min(384 - 32, nextY));

      const playerHitbox = {
        x: nextX + 6,  
        y: nextY + 20, 
        w: 20,
        h: 12
      };

      let hit = false;
      for (let box of COLLISION_BOXES) {
        if (playerHitbox.x < box.x + box.w && 
            playerHitbox.x + playerHitbox.w > box.x && 
            playerHitbox.y < box.y + box.h && 
            playerHitbox.y + playerHitbox.h > box.y) {
          hit = true;
          break;
        }
      }

      if (!hit) {
        setPlayerPosition({ x: nextX, y: nextY });
      }
    };

    const handleKeyUp = () => setIsWalking(false);

    if (gameState === 'play') {
        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);
    }
    return () => {
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, playerPosition]);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-[#111] text-[#222]">
      <div className="flex flex-col gap-4 items-center">
        
        {/* TOP SCREEN */}
        <div className="w-[512px] h-[384px] bg-black rounded-xl border-[12px] border-[#333] relative overflow-hidden shadow-[0_0_30px_rgba(0,0,0,0.8)]">
          <div 
            className="w-full h-full relative" 
            style={{ 
              backgroundImage: 'url(/image_f017c4.png)', 
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              imageRendering: 'pixelated'
            }}
          >
            {gameState === 'play' && (
              <div className="absolute bottom-3 right-3 bg-black/60 text-white text-[9px] px-2 py-1 rounded border border-white/20 z-40 shadow">
                Use ARROW KEYS to move
              </div>
            )}
            
            <div className="absolute z-30 transition-all duration-75 ease-linear" style={{ left: playerPosition.x, top: playerPosition.y }}>
              <PlayerSprite isWalking={isWalking} direction={playerDirection} />
            </div>

            {gameState === 'intro' && (
              <div className="absolute inset-x-2 bottom-2 z-50">
                <div 
                  onClick={() => {
                    if (dialogueIndex < INTRO_DIALOGUE.length - 1) {
                      setDialogueIndex(prev => prev + 1);
                    } else {
                      setGameState('play');
                    }
                  }}
                  className="bg-white/95 border-[4px] border-double border-[#555] rounded-lg p-3 text-[12px] leading-loose cursor-pointer shadow-xl flex items-center justify-between"
                >
                  <span>{INTRO_DIALOGUE[dialogueIndex]}</span>
                  <div className="text-red-500 animate-bounce text-[10px] ml-2">▼</div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* BOTTOM SCREEN */}
        <div className="w-[512px] h-[384px] bg-[#d8d8d8] rounded-xl border-[12px] border-[#333] p-3 flex flex-col shadow-[0_0_30px_rgba(0,0,0,0.8)]">
          <div className="flex justify-between mb-3 gap-2">
            <button onClick={() => setActiveTab('trainer')} className={`flex-1 py-2 text-[10px] border-[3px] rounded shadow-sm font-bold ${activeTab === 'trainer' ? 'bg-[#f85858] text-white border-[#b83838]' : 'bg-[#f0f0f0] border-[#a0a0a0] text-[#555]'}`}>TRAINER</button>
            <button onClick={() => setActiveTab('badges')} className={`flex-1 py-2 text-[10px] border-[3px] rounded shadow-sm font-bold ${activeTab === 'badges' ? 'bg-[#5898f8] text-white border-[#3868b8]' : 'bg-[#f0f0f0] border-[#a0a0a0] text-[#555]'}`}>EXPERIENCE</button>
            <button onClick={() => setActiveTab('items')} className={`flex-1 py-2 text-[10px] border-[3px] rounded shadow-sm font-bold ${activeTab === 'items' ? 'bg-[#f8b838] text-black border-[#a87818]' : 'bg-[#f0f0f0] border-[#a0a0a0] text-[#555]'}`}>PROJECTS</button>
          </div>

          <div className="flex-1 bg-white border-[4px] border-double border-[#888] rounded p-4 overflow-y-auto text-[10px] leading-loose shadow-inner">
            {activeTab === 'trainer' && (
              <div className="space-y-4 pt-2">
                <div className="flex justify-between border-b-2 border-dashed border-[#ccc] pb-2"><span className="text-[#888]">NAME</span><span className="font-bold">{PORTFOLIO_DATA.trainer.name}</span></div>
                <div className="flex justify-between border-b-2 border-dashed border-[#ccc] pb-2"><span className="text-[#888]">CLASS</span><span className="font-bold">{PORTFOLIO_DATA.trainer.class}</span></div>
                <div className="flex justify-between border-b-2 border-dashed border-[#ccc] pb-2"><span className="text-[#888]">BASE</span><span className="font-bold">{PORTFOLIO_DATA.trainer.school}</span></div>
                <div className="mt-6 text-[#3868b8] text-center p-3 bg-[#e8f0f8] rounded border border-[#b8d0f8] font-bold">"{PORTFOLIO_DATA.trainer.quest}"</div>
              </div>
            )}
            {activeTab === 'badges' && (
              <div className="space-y-4">
                {PORTFOLIO_DATA.badges.map(b => (
                  <div key={b.id} className="flex gap-4 border-b-2 border-dotted border-[#ccc] pb-3 items-center">
                    {/* CSS Pokéball Icon */}
                    <div className="w-10 h-10 rounded-full border-2 border-black overflow-hidden relative flex-shrink-0 shadow-sm bg-white">
                      <div className="absolute top-0 left-0 w-full h-[18px] bg-[#e82828] border-b-2 border-black"></div>
                      <div className="absolute top-[16px] left-0 w-full h-[4px] bg-black z-10"></div>
                      <div className="absolute top-[12px] left-[14px] w-[12px] h-[12px] bg-white rounded-full border-2 border-black z-20 flex items-center justify-center">
                        <div className="w-[4px] h-[4px] bg-[#444] rounded-full"></div>
                      </div>
                    </div>
                    <div>
                      <div className="font-bold text-[#444] text-[11px]">{b.title}</div>
                      <div className="text-[#666] font-bold text-[9px]">{b.role}</div>
                      <div className="text-[#777] text-[9px] leading-tight mt-1">{b.desc}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
            {activeTab === 'items' && (
              <div className="space-y-4">
                {PORTFOLIO_DATA.items.map(i => (
                  <div key={i.id} className="border-b border-[#eee] pb-3 pl-4 relative">
                    <div className="absolute left-0 top-1.5 w-2 h-2 bg-[#f85858] transform rotate-45"></div>
                    <a href={i.link} target="_blank" rel="noopener noreferrer" className="font-bold text-[#3868b8] hover:underline block text-[11px]">{i.name}</a>
                    <div className="text-[#666] leading-tight mt-1">{i.desc}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
