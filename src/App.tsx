import React, { useEffect, useState } from 'react';
import { loadState, saveState, resetState, UserState, QuestItem } from './lib/store';
import { playSfx, preloadSfx, setSfxMuted } from './lib/audio';
import { TopHud } from './components/TopHud';
import { BottomNav, NavTab } from './components/BottomNav';
import { GiftModal } from './components/GiftModal';
import { StreakGoalModal } from './components/StreakGoalModal';
import { QuestsModal } from './components/QuestsModal';
import { MenuDrawer } from './components/MenuDrawer';
import { JeloModal } from './components/JeloModal';
import { TutorialEmbed } from './components/TutorialEmbed';
import { Onboarding } from './screens/Onboarding';
import { ArenaScreen, ArenaMode } from './screens/ArenaScreen';
import { MathDuelScreen } from './screens/MathDuelScreen';
import { MindSnapScreen } from './screens/MindSnapScreen';
import { ZipGameScreen } from './screens/ZipGameScreen';
import { PipesGameScreen } from './screens/PipesGameScreen';
import { MiniPuzzleScreen } from './screens/MiniPuzzleScreen';
import { DailiesScreen } from './screens/DailiesScreen';
import { InsightsScreen } from './screens/InsightsScreen';
import { SnacScreen } from './screens/SnacScreen';
import { FeedScreen } from './screens/FeedScreen';

type ActiveGame =
  | null
  | { type: 'math'; mode: 'sprint' | 'ability' | 'fastest' | 'practice' }
  | { type: 'mindsnap' }
  | { type: 'zip' }
  | { type: 'pipes' }
  | { type: 'sudoku' }
  | { type: 'crossmath' };

type TutGame = 'zip' | 'pipes' | 'mindsnap' | 'duel' | 'flow' | 'queens' | 'tango' | 'patches' | 'flipmatch' | 'wend';

export default function App() {
  const [user, setUser] = useState<UserState>(() => loadState());
  const [tab, setTab] = useState<NavTab>('arena');
  const [menuOpen, setMenuOpen] = useState(false);
  const [subView, setSubView] = useState<'none' | 'insights'>('none');
  const [activeGame, setActiveGame] = useState<ActiveGame>(null);
  const [showGift, setShowGift] = useState(false);
  const [showStreakGoal, setShowStreakGoal] = useState(false);
  const [showQuests, setShowQuests] = useState(false);
  const [showJelo, setShowJelo] = useState(false);
  const [tutorial, setTutorial] = useState<{ game: TutGame; title: string; after?: ActiveGame } | null>(null);

  useEffect(() => {
    saveState(user);
    setSfxMuted(!user.soundEnabled);
  }, [user]);

  useEffect(() => {
    preloadSfx();
  }, []);

  const updateUser = (fn: (prev: UserState) => UserState) => setUser((prev) => fn(prev));

  const startArenaMode = (mode: ArenaMode) => {
    if (mode === 'zip') {
      setTutorial({ game: 'zip', title: 'Zip', after: { type: 'zip' } });
    } else if (mode === 'pipes') {
      setTutorial({ game: 'pipes', title: 'Pipes', after: { type: 'pipes' } });
    } else if (mode === 'mindsnap') {
      setActiveGame({ type: 'mindsnap' });
    } else if (mode === 'sudoku') {
      setActiveGame({ type: 'sudoku' });
    } else if (mode === 'crossmath') {
      setActiveGame({ type: 'crossmath' });
    } else {
      setActiveGame({ type: 'math', mode });
    }
  };

  const handleMatchFinish = (res: {
    mode: string;
    opponent: string;
    opponentRating: number;
    playerScore: number;
    opponentScore: number;
    won: boolean;
    ratingDelta: number;
    piEarned: number;
    xpEarned: number;
  }) => {
    updateUser((prev) => {
      const nextRating = Math.max(400, prev.rating + res.ratingDelta);
      const nextQuests = prev.quests.map((q) => {
        if (q.claimed) return q;
        if (q.action === 'mindsnap' && res.mode === 'Mind Snap') {
          return { ...q, progress: Math.min(q.goal, q.progress + 1) };
        }
        if (q.action === 'sprint' && res.mode === 'Sprint Duel') {
          return { ...q, progress: Math.min(q.goal, q.progress + 1) };
        }
        if (q.action === 'win_sprint' && res.mode === 'Sprint Duel' && res.won) {
          return { ...q, progress: Math.min(q.goal, q.progress + 1) };
        }
        return q;
      });
      return {
        ...prev,
        rating: nextRating,
        piCoins: prev.piCoins + res.piEarned,
        xp: prev.xp + res.xpEarned,
        dailyGamesPlayed: prev.dailyGamesPlayed + 1,
        quests: nextQuests,
        matches: [{ id: `m_${Date.now()}`, ...res, date: 'Just now' }, ...prev.matches],
        ratingHistory: [...prev.ratingHistory.slice(-11), nextRating],
      };
    });
  };

  const markDailySolved = (id: string) => {
    updateUser((prev) => ({
      ...prev,
      piCoins: prev.piCoins + 15,
      xp: prev.xp + 15,
      completedDailies: prev.completedDailies.includes(id)
        ? prev.completedDailies
        : [...prev.completedDailies, id],
    }));
  };

  if (!user.onboarded) {
    return (
      <div className="app-shell">
        <Onboarding
          initialUsername={user.username}
          onComplete={(uname) => {
            updateUser((p) => ({
              ...p,
              username: uname,
              displayName: uname.toUpperCase(),
              onboarded: true,
            }));
            setShowGift(true);
          }}
        />
      </div>
    );
  }

  return (
    <div className="app-shell">
      {/* Main Top HUD */}
      {subView === 'none' && (
        <TopHud
          piCoins={user.piCoins}
          streak={user.streak}
          dailyGoalGames={user.dailyGoalGames}
          xp={user.xp}
          soundEnabled={user.soundEnabled}
          onToggleSound={() => {
            updateUser((p) => ({ ...p, soundEnabled: !p.soundEnabled }));
          }}
          onOpenQuests={() => setShowQuests(true)}
          onOpenStreak={() => setShowStreakGoal(true)}
        />
      )}

      {/* Tab Content */}
      {subView === 'insights' ? (
        <InsightsScreen user={user} onBack={() => setSubView('none')} />
      ) : tab === 'arena' ? (
        <ArenaScreen user={user} onStartMode={startArenaMode} />
      ) : tab === 'snac' ? (
        <SnacScreen onReward={(pi) => updateUser((p) => ({ ...p, piCoins: p.piCoins + pi, xp: p.xp + 2 }))} />
      ) : tab === 'dailies' ? (
        <DailiesScreen user={user} onStartDaily={(k) => startArenaMode(k)} />
      ) : (
        <FeedScreen user={user} />
      )}

      {/* Menu Bento Drawer */}
      {menuOpen && (
        <MenuDrawer
          user={user}
          onClose={() => setMenuOpen(false)}
          onAction={(act) => {
            setMenuOpen(false);
            if (act === 'insights') setSubView('insights');
            if (act === 'bots' || act === 'contest' || act === 'compete') {
              setActiveGame({ type: 'math', mode: 'sprint' });
            }
            if (act === 'practice') setActiveGame({ type: 'math', mode: 'practice' });
            if (act === 'tips') setShowJelo(true);
            if (act === 'reset') {
              const fresh = resetState();
              setUser(fresh);
              setTab('arena');
              setSubView('none');
            }
          }}
        />
      )}

      {/* Bottom Navigation */}
      <BottomNav
        active={tab}
        menuOpen={menuOpen}
        onSelect={(next) => {
          if (next === 'menu') {
            setMenuOpen((o) => !o);
          } else {
            setMenuOpen(false);
            setSubView('none');
            setTab(next);
          }
        }}
        onOpenJelo={() => setShowJelo(true)}
      />

      {/* Fullscreen Games */}
      {activeGame?.type === 'math' && (
        <MathDuelScreen
          user={user}
          mode={activeGame.mode}
          onExit={() => setActiveGame(null)}
          onFinish={handleMatchFinish}
        />
      )}
      {activeGame?.type === 'mindsnap' && (
        <MindSnapScreen
          user={user}
          onExit={() => setActiveGame(null)}
          onOpenTutorial={() => setTutorial({ game: 'mindsnap', title: 'Mind Snap' })}
          onFinish={handleMatchFinish}
        />
      )}
      {activeGame?.type === 'zip' && (
        <ZipGameScreen
          skips={user.skips}
          hints={user.hints}
          onExit={() => setActiveGame(null)}
          onOpenTutorial={() => setTutorial({ game: 'zip', title: 'Zip' })}
          onComplete={() => markDailySolved('zip')}
        />
      )}
      {activeGame?.type === 'pipes' && (
        <PipesGameScreen
          skips={user.skips}
          hints={user.hints}
          onExit={() => setActiveGame(null)}
          onOpenTutorial={() => setTutorial({ game: 'pipes', title: 'Pipes' })}
          onComplete={() => markDailySolved('pipes')}
        />
      )}
      {activeGame?.type === 'sudoku' && (
        <MiniPuzzleScreen
          kind="sudoku"
          onExit={() => setActiveGame(null)}
          onComplete={() => markDailySolved('sudoku')}
        />
      )}
      {activeGame?.type === 'crossmath' && (
        <MiniPuzzleScreen
          kind="crossmath"
          onExit={() => setActiveGame(null)}
          onComplete={() => markDailySolved('crossmath')}
        />
      )}

      {/* Real Extracted Matiks HTML Tutorials */}
      {tutorial && (
        <TutorialEmbed
          game={tutorial.game}
          title={tutorial.title}
          onClose={() => {
            const after = tutorial.after;
            setTutorial(null);
            if (after) setActiveGame(after);
          }}
          onComplete={() => {
            const after = tutorial.after;
            setTutorial(null);
            if (after) setActiveGame(after);
          }}
        />
      )}

      {/* Modals */}
      {showGift && (
        <GiftModal
          onClose={() => { setShowGift(false); setShowStreakGoal(true); }}
          onClaim={(amount) => {
            updateUser((p) => ({ ...p, piCoins: p.piCoins + amount }));
            setShowGift(false);
            setShowStreakGoal(true);
          }}
        />
      )}
      {showStreakGoal && (
        <StreakGoalModal
          currentGoal={user.streakGoalDays}
          onCommit={(days) => {
            updateUser((p) => ({ ...p, streakGoalDays: days }));
            setShowStreakGoal(false);
            playSfx('pop', 0.5);
          }}
        />
      )}
      {showQuests && (
        <QuestsModal
          quests={user.quests}
          onClose={() => setShowQuests(false)}
          onClaim={(id) => {
            updateUser((p) => {
              const q = p.quests.find((x) => x.id === id);
              if (!q || q.claimed) return p;
              return {
                ...p,
                piCoins: p.piCoins + q.piReward,
                xp: p.xp + q.xpReward,
                quests: p.quests.map((x) => (x.id === id ? { ...x, claimed: true } : x)),
              };
            });
          }}
          onPlayQuest={(action: QuestItem['action']) => {
            setShowQuests(false);
            if (action === 'mindsnap') setActiveGame({ type: 'mindsnap' });
            else if (action === 'puzzle') startArenaMode('zip');
            else setActiveGame({ type: 'math', mode: 'sprint' });
          }}
        />
      )}
      {showJelo && <JeloModal onClose={() => setShowJelo(false)} />}
    </div>
  );
}
