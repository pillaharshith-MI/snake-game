import { useState, useEffect, useCallback } from 'react';
import { useInterval } from '../hooks/useInterval';

type Point = { x: number; y: number };

const GRID_SIZE = 20;
const INITIAL_SNAKE = [{ x: 10, y: 10 }];
const INITIAL_DIRECTION = { x: 0, y: -1 };

export default function SnakeGame({ onScoreUpdate }: { onScoreUpdate: (score: number) => void }) {
  const [snake, setSnake] = useState<Point[]>(INITIAL_SNAKE);
  const [direction, setDirection] = useState<Point>(INITIAL_DIRECTION);
  const [food, setFood] = useState<Point>({ x: 15, y: 10 });
  const [isGameOver, setIsGameOver] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [score, setScore] = useState(0);

  // Avoid direction reversing into itself
  const handleKeyDown = useCallback(
    (e: KeyboardEvent) => {
      // Prevent scrolling when using arrows
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) {
        e.preventDefault();
      }

      if (isGameOver) {
        if (e.key === 'Enter') resetGame();
        return;
      }

      if (e.key === ' ' || e.key === 'Escape') {
        setIsPaused(p => !p);
        return;
      }

      if (isPaused) return;

      switch (e.key) {
        case 'ArrowUp':
        case 'w':
          if (direction.y === 0) setDirection({ x: 0, y: -1 });
          break;
        case 'ArrowDown':
        case 's':
          if (direction.y === 0) setDirection({ x: 0, y: 1 });
          break;
        case 'ArrowLeft':
        case 'a':
          if (direction.x === 0) setDirection({ x: -1, y: 0 });
          break;
        case 'ArrowRight':
        case 'd':
          if (direction.x === 0) setDirection({ x: 1, y: 0 });
          break;
      }
    },
    [direction, isGameOver, isPaused]
  );

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  const resetGame = () => {
    setSnake(INITIAL_SNAKE);
    setDirection(INITIAL_DIRECTION);
    setScore(0);
    onScoreUpdate(0);
    setIsGameOver(false);
    setIsPaused(false);
    spawnFood(INITIAL_SNAKE);
  };

  const spawnFood = (currentSnake: Point[]) => {
    let newFood: Point;
    while (true) {
      newFood = {
        x: Math.floor(Math.random() * GRID_SIZE),
        y: Math.floor(Math.random() * GRID_SIZE),
      };
      // Make sure food is not on snake
      // eslint-disable-next-line no-loop-func
      if (!currentSnake.some(segment => segment.x === newFood.x && segment.y === newFood.y)) {
        break;
      }
    }
    setFood(newFood);
  };

  const checkCollision = (head: Point) => {
    // Walls
    if (head.x < 0 || head.x >= GRID_SIZE || head.y < 0 || head.y >= GRID_SIZE) {
      return true;
    }
    // Self
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    for (const segment of snake) {
      if (head.x === segment.x && head.y === segment.y) {
        return true;
      }
    }
    return false;
  };

  const gameLoop = () => {
    if (isGameOver || isPaused) return;

    setSnake((prevSnake) => {
      const head = prevSnake[0];
      const newHead = { x: head.x + direction.x, y: head.y + direction.y };

      if (checkCollision(newHead)) {
        setIsGameOver(true);
        return prevSnake;
      }

      const newSnake = [newHead, ...prevSnake];

      // Eaten food
      if (newHead.x === food.x && newHead.y === food.y) {
        const newScore = score + 10;
        setScore(newScore);
        onScoreUpdate(newScore);
        spawnFood(newSnake);
      } else {
        newSnake.pop(); // remove tail
      }

      return newSnake;
    });
  };

  useInterval(gameLoop, isGameOver || isPaused ? null : 150);

  return (
    <div className="flex flex-col items-center justify-center w-full max-w-[400px]">
      <div 
        className="grid border border-white/5 relative bg-transparent"
        style={{
          gridTemplateColumns: `repeat(${GRID_SIZE}, 1fr)`,
          width: '100%',
          aspectRatio: '1/1'
        }}
      >
        {isGameOver && (
          <div className="absolute inset-0 bg-[#050508]/90 flex flex-col items-center justify-center z-10">
            <h2 className="text-3xl font-sans font-bold text-fuchsia-500 shadow-[0_0_10px_var(--color-neon-purple)] mb-4 uppercase italic tracking-tighter">GAME OVER</h2>
            <p className="text-cyan-400 mb-6 font-mono">Score: {score}</p>
            <button 
              onClick={resetGame}
              className="px-6 py-2 border border-cyan-400 text-cyan-400 rounded-sm font-mono hover:bg-cyan-400 hover:text-black hover:shadow-[0_0_15px_rgba(34,211,238,0.5)] transition-all duration-300 text-xs tracking-widest uppercase"
            >
              TRY AGAIN [ENTER]
            </button>
          </div>
        )}
        
        {isPaused && !isGameOver && (
          <div className="absolute inset-0 bg-[#050508]/80 flex flex-col items-center justify-center z-10 backdrop-blur-sm">
            <h2 className="text-3xl font-sans font-bold text-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)] mb-4 animate-pulse uppercase italic tracking-tighter">PAUSED</h2>
            <p className="text-white/60 font-mono text-xs uppercase tracking-widest">Press SPACE to resume</p>
          </div>
        )}

        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, i) => {
          const x = i % GRID_SIZE;
          const y = Math.floor(i / GRID_SIZE);
          const isFood = food.x === x && food.y === y;
          const isSnakeHead = snake[0].x === x && snake[0].y === y;
          const isSnakeBody = snake.some((segment, idx) => idx !== 0 && segment.x === x && segment.y === y);

          return (
            <div 
              key={i} 
              className={`
                ${isFood ? 'bg-fuchsia-500 shadow-[0_0_15px_#f5d] rounded-full scale-75' : ''}
                ${isSnakeHead ? 'bg-cyan-400 shadow-[0_0_10px_rgba(34,211,238,0.8)]' : ''}
                ${isSnakeBody ? 'bg-cyan-400/80 scale-95' : ''}
              `}
            />
          );
        })}
      </div>
      <div className="mt-6 flex gap-4 text-[10px] font-mono text-cyan-400/60 uppercase tracking-widest">
        <span>WASD/Arrows to Move</span>
        <span className="text-white/20">•</span>
        <span>SPACE to Pause</span>
      </div>
    </div>
  );
}
