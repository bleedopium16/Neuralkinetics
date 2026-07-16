import { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ArrowUpRight, Lock } from 'lucide-react';
import { EASE } from '../../animations/variants.js';
import JobFinder from '../features/JobFinder/JobFinder.jsx';
import ResumeAnalysis from '../features/ResumeAnalysis/ResumeAnalysis.jsx';
import AtsScore from '../features/AtsScore/AtsScore.jsx';
import JobMatch from '../features/JobMatch/JobMatch.jsx';
import SkillGap from '../features/SkillGap/SkillGap.jsx';
import CoverLetter from '../features/CoverLetter/CoverLetter.jsx';
import MockInterview from '../features/MockInterview/MockInterview.jsx';
import CodeExplanation from '../features/CodeExplanation/CodeExplanation.jsx';
import CodeReview from '../features/CodeReview/CodeReview.jsx';
import BugDetection from '../features/BugDetection/BugDetection.jsx';
import UnitTests from '../features/UnitTests/UnitTests.jsx';
import ReadmeGen from '../features/ReadmeGen/ReadmeGen.jsx';
import CodeTranslation from '../features/CodeTranslation/CodeTranslation.jsx';
import SmartSummary from '../features/SmartSummary/SmartSummary.jsx';
import AskDoc from '../features/AskDoc/AskDoc.jsx';
import StudyNotes from '../features/StudyNotes/StudyNotes.jsx';
import Flashcards from '../features/Flashcards/Flashcards.jsx';
import Quiz from '../features/Quiz/Quiz.jsx';
import DocChat from '../features/DocChat/DocChat.jsx';
import './FeatureHub.css';

/**
 * Maps a feature id → its actual component.
 * To make a feature live: build its component, add it here, and flip
 * `live: true` in workspaces.js. Nothing else needs to change.
 */
const FEATURE_COMPONENTS = {
  'job-finder': JobFinder,
  'resume-analysis': ResumeAnalysis,
  'ats-score': AtsScore,
  'jd-match': JobMatch,
  'skill-gap': SkillGap,
  'cover-letter': CoverLetter,
  'interview-qs': MockInterview,
  'code-explain': CodeExplanation,
  'code-review': CodeReview,
  'bug-detect': BugDetection,
  'unit-tests': UnitTests,
  'readme-gen': ReadmeGen,
  'code-translate': CodeTranslation,
  'smart-summary': SmartSummary,
  'ask-questions': AskDoc,
  'study-notes': StudyNotes,
  'flashcards': Flashcards,
  'quiz': Quiz,
  'doc-chat': DocChat,
};

export default function FeatureHub({ workspace }) {
  // Which feature is open inside this workspace (null = show the hub grid).
  const [activeFeature, setActiveFeature] = useState(null);

  const feature = workspace.features?.find((f) => f.id === activeFeature) || null;
  const FeatureComponent = feature ? FEATURE_COMPONENTS[feature.id] : null;

  // ---------- A feature is open ----------
  if (feature && FeatureComponent) {
    return (
      <div className="hub">
        <button
          className="hub__back"
          type="button"
          onClick={() => setActiveFeature(null)}
        >
          <ArrowLeft size={14} strokeWidth={2} aria-hidden="true" />
          All features
        </button>
        <h3 className="hub__feature-title">{feature.label}</h3>
        <FeatureComponent />
      </div>
    );
  }

  // ---------- The hub grid ----------
  return (
    <div className="hub">
      <p className="hub__label">{workspace.features.length} features</p>
      <div className="hub__grid">
        {workspace.features.map((f, i) => (
          <motion.button
            key={f.id}
            type="button"
            className={`hub__card ${f.live ? '' : 'hub__card--locked'} ${f.special ? 'hub__card--special' : ''}`}
            disabled={!f.live}
            onClick={() => f.live && setActiveFeature(f.id)}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: i * 0.03, ease: EASE }}
          >
            <div className="hub__card-top">
              <span className="hub__card-label">
                {f.label}
                {f.special && <span className="hub__special">Featured</span>}
              </span>
              {f.live ? (
                <ArrowUpRight size={15} strokeWidth={2} className="hub__card-arrow" aria-hidden="true" />
              ) : (
                <span className="hub__badge">
                  <Lock size={10} strokeWidth={2.5} aria-hidden="true" />
                  Soon
                </span>
              )}
            </div>
            <span className="hub__card-desc">{f.desc}</span>
          </motion.button>
        ))}
      </div>
    </div>
  );
}
