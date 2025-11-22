import React from 'react';
import { useGame } from '../contexts/GameContext';
import { StepType } from '../types';
import './Results.css';

const Results: React.FC = () => {
  const { roomState, nextSlide, previousSlide, playAgain } = useGame();

  if (!roomState?.currentRound?.chains) return null;

  const { chains, currentSlideIndex } = roomState.currentRound;
  const currentChain = chains[currentSlideIndex];
  const isFirstSlide = currentSlideIndex === 0;
  const isLastSlide = currentSlideIndex === chains.length - 1;

  return (
    <div className="results">
      <div className="results-container">
        <h1 className="results-title">🎭 The Results!</h1>
        
        <div className="slide-counter">
          Chain {currentSlideIndex + 1} of {chains.length}
        </div>

        <div className="chain-display">
          <div className="chain-step origin-step">
            <div className="step-header">
              <span className="step-icon">📝</span>
              <span className="step-label">Original by {currentChain.originPlayerNickname}</span>
            </div>
            <div className="step-content text-content">
              {currentChain.originText}
            </div>
          </div>

          {currentChain.steps.map((step, index) => (
            <React.Fragment key={index}>
              <div className="chain-arrow">↓</div>
              <div className="chain-step">
                <div className="step-header">
                  <span className="step-icon">{step.type === StepType.Emoji ? '🎨' : '🔤'}</span>
                  <span className="step-label">
                    {step.type === StepType.Emoji ? 'Emoji by' : 'Guessed by'} {step.playerNickname}
                  </span>
                </div>
                <div className={`step-content ${step.type === StepType.Emoji ? 'emoji-content' : 'text-content'}`}>
                  {step.value}
                </div>
              </div>
            </React.Fragment>
          ))}
        </div>

        <div className="navigation-buttons">
          {roomState.isHost ? (
            <>
              <button 
                className="btn btn-secondary" 
                onClick={previousSlide}
                disabled={isFirstSlide}
              >
                ← Previous
              </button>
              {isLastSlide ? (
                <button className="btn btn-primary" onClick={playAgain}>
                  🔄 Play Again
                </button>
              ) : (
                <button className="btn btn-primary" onClick={nextSlide}>
                  Next →
                </button>
              )}
            </>
          ) : (
            <p className="host-control-message">Host is controlling the slides</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Results;
