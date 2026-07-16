import { ScoreHeader, BulletList, ChipRow } from '../features/shared/FeatureUI.jsx';
import CodeBlock from '../features/shared/CodeBlock.jsx';

/**
 * Re-renders a saved result from history. Reads the entry's featureId and shows
 * the matching layout. Kept simple — a readable summary of each result type.
 */
export default function ResultViewer({ entry }) {
  const r = entry.result || {};

  switch (entry.featureId) {
    case 'resume-analysis':
      return (
        <>
          <ScoreHeader score={r.score} text={r.summary} />
          <BulletList title="Strengths" items={r.strengths} tone="good" />
          <BulletList title="Weaknesses" items={r.weaknesses} tone="warn" />
          <BulletList title="Suggestions" items={r.suggestions} tone="info" />
        </>
      );

    case 'ats-score':
      return (
        <>
          <ScoreHeader score={r.atsScore} text={r.verdict} />
          {r.categories?.map((c) => (
            <div key={c.name} style={{ marginBottom: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 500 }}>
                <span>{c.name}</span><span style={{ color: 'var(--text-muted)' }}>{c.score}</span>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--text-muted)', marginTop: 4 }}>{c.note}</p>
            </div>
          ))}
          <ChipRow title="Missing Keywords" chips={r.missingKeywords} />
          <BulletList title="Quick Fixes" items={r.quickFixes} tone="info" />
        </>
      );

    case 'jd-match':
      return (
        <>
          <ScoreHeader score={r.matchScore} text={r.verdict} />
          <ChipRow title="Matching Skills" chips={r.matchingSkills} />
          <ChipRow title="Missing Skills" chips={r.missingSkills} />
          <BulletList title="Recommendations" items={r.recommendations} tone="info" />
        </>
      );

    case 'skill-gap':
      return (
        <>
          <ScoreHeader score={r.readiness} text={r.summary} />
          <ChipRow title="Skills You Have" chips={r.haveSkills} />
          <BulletList title="Skill Gaps" items={r.gapSkills?.map((g) => `${g.skill} — ${g.why}`)} tone="warn" />
          <BulletList title="Learning Path" items={r.learningPath} tone="info" />
        </>
      );

    case 'cover-letter':
      return (
        <>
          <div style={{
            background: 'var(--off-white)', border: '1px solid var(--border-light)',
            borderRadius: 16, padding: 20, whiteSpace: 'pre-wrap',
            fontSize: 13.5, lineHeight: 1.7,
          }}>{r.coverLetter}</div>
          <BulletList title="Tips" items={r.tips} tone="info" />
        </>
      );

    case 'interview-qs':
      return (
        <BulletList
          title={`${r.questions?.length || 0} Questions`}
          items={r.questions?.map((q) => `[${q.category}] ${q.question}`)}
          tone="info"
        />
      );

    case 'code-explain':
      return (
        <>
          <div className="fu-block">
            <p className="fu-block-title">Overview · {r.language}</p>
            <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--black)' }}>{r.overview}</p>
          </div>
          <BulletList
            title="Walkthrough"
            items={r.walkthrough?.map((w) => `${w.part} — ${w.explanation}`)}
            tone="info"
          />
          <ChipRow title="Key Concepts" chips={r.keyConcepts} />
          {r.note && <BulletList title="Note" items={[r.note]} tone="warn" />}
        </>
      );

    case 'code-review':
      return (
        <>
          <ScoreHeader score={r.score} text={r.summary} />
          <BulletList
            title="Issues"
            items={r.issues?.map((x) => `[${x.severity}] ${x.title} — ${x.fix}`)}
            tone="warn"
          />
          <BulletList title="Positives" items={r.positives} tone="good" />
        </>
      );

    case 'bug-detect':
      return (
        <>
          <BulletList
            title={`${r.bugsFound} Bug(s) Found`}
            items={r.bugs?.map((b) => `[${b.severity}] ${b.problem} → ${b.fix}`)}
            tone="warn"
          />
          <BulletList title="Edge Cases" items={r.edgeCases} tone="info" />
        </>
      );

    case 'unit-tests':
      return (
        <>
          <ChipRow title="Framework" chips={[r.framework]} />
          <CodeBlock code={r.testCode} language={(r.language || '').toLowerCase()} filename="tests" />
          <BulletList title="Covers" items={r.covers} tone="good" />
        </>
      );

    case 'readme-gen':
      return (
        <>
          <ChipRow title="Sections" chips={r.sections} />
          <CodeBlock code={r.readme} language="markdown" filename="README.md" />
        </>
      );

    case 'code-translate':
      return (
        <>
          <ChipRow title="Translation" chips={[`${r.fromLanguage} \u2192 ${r.toLanguage}`]} />
          <CodeBlock code={r.translatedCode} language={(r.toLanguage || '').toLowerCase()} filename="translated" />
          <BulletList title="Notes" items={r.notes} tone="info" />
        </>
      );

    case 'smart-summary':
      return (
        <>
          <div className="fu-block">
            <p className="fu-block-title">{r.title}</p>
            <p style={{ fontSize: 14, lineHeight: 1.6, fontWeight: 500 }}>{r.tldr}</p>
          </div>
          <BulletList title="Key Points" items={r.keyPoints} tone="info" />
          <BulletList title="Takeaways" items={r.takeaways} tone="good" />
        </>
      );

    case 'ask-questions':
      return (
        <>
          <div className="fu-block">
            <p className="fu-block-title">Q</p>
            <p style={{ fontSize: 14, fontWeight: 500 }}>{r.question}</p>
          </div>
          <div className="fu-block">
            <p className="fu-block-title">Answer</p>
            <p style={{ fontSize: 14, lineHeight: 1.6 }}>{r.answer}</p>
          </div>
        </>
      );

    case 'study-notes':
      return (
        <>
          <div className="fu-block">
            <p className="fu-block-title">{r.topic}</p>
            <p style={{ fontSize: 14, lineHeight: 1.6, color: 'var(--text-muted)' }}>{r.summary}</p>
          </div>
          {r.notes?.map((g, i) => (
            <BulletList key={i} title={g.heading} items={g.points} tone="info" />
          ))}
        </>
      );

    case 'flashcards':
      return (
        <BulletList
          title={`${r.cards?.length || 0} Flashcards · ${r.topic || ''}`}
          items={r.cards?.map((c) => `${c.front} — ${c.back}`)}
          tone="info"
        />
      );

    case 'quiz':
      return <ScoreHeader score={r.pct} text={`You scored ${r.score} of ${r.total} on "${r.topic}".`} />;

    case 'doc-chat':
      return (
        <>
          <div className="fu-block">
            <p className="fu-block-title">Q</p>
            <p style={{ fontSize: 14, fontWeight: 500 }}>{r.question}</p>
          </div>
          <div className="fu-block">
            <p className="fu-block-title">Answer</p>
            <p style={{ fontSize: 14, lineHeight: 1.6 }}>{r.answer}</p>
          </div>
        </>
      );

    case 'job-finder':
      return (
        <>
          <div className="fu-block">
            <p className="fu-block-title">{r.count} matches found</p>
          </div>
          <BulletList title="Top Matches" items={r.top} tone="good" />
        </>
      );

    default:
      return <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>Result saved.</p>;
  }
}
