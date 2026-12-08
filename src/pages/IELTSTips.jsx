import { useState } from 'react';
import { BookOpen, PenTool, Mic, CheckCircle, AlertCircle, Lightbulb, Star, Headphones, Eye } from 'lucide-react';

const tabs = [
  { id: 'grammar', label: 'Grammar', icon: BookOpen },
  { id: 'writing', label: 'Writing', icon: PenTool },
  { id: 'speaking', label: 'Speaking', icon: Mic },
  { id: 'reading', label: 'Reading', icon: Eye },
  { id: 'listening', label: 'Listening', icon: Headphones },
];

function TipCard({ type = 'tip', title, children }) {
  const styles = {
    tip: {
      border: 'border-primary-200',
      bg: 'bg-primary-50',
      icon: <Lightbulb size={15} className="text-primary-600 shrink-0 mt-0.5" />,
      label: 'TIP',
      labelColor: 'text-primary-700',
    },
    warning: {
      border: 'border-amber-200',
      bg: 'bg-amber-50',
      icon: <AlertCircle size={15} className="text-amber-600 shrink-0 mt-0.5" />,
      label: 'AVOID',
      labelColor: 'text-amber-700',
    },
    rule: {
      border: 'border-gray-200',
      bg: 'bg-white',
      icon: <CheckCircle size={15} className="text-emerald-600 shrink-0 mt-0.5" />,
      label: 'RULE',
      labelColor: 'text-emerald-700',
    },
    star: {
      border: 'border-violet-200',
      bg: 'bg-violet-50',
      icon: <Star size={15} className="text-violet-600 shrink-0 mt-0.5" />,
      label: 'KEY',
      labelColor: 'text-violet-700',
    },
  };

  const s = styles[type];

  return (
    <div className={`rounded-xl border ${s.border} ${s.bg} p-4`}>
      <div className="flex items-start gap-2.5">
        {s.icon}
        <div className="flex-1 min-w-0">
          {title && (
            <div className="flex items-center gap-2 mb-1.5">
              <span className={`text-xs font-bold tracking-widest ${s.labelColor}`}>{s.label}</span>
              <span className="font-semibold text-gray-800 text-sm">{title}</span>
            </div>
          )}
          <div className="text-sm text-gray-700 leading-relaxed space-y-1.5">{children}</div>
        </div>
      </div>
    </div>
  );
}

function ExampleBox({ wrong, right, label }) {
  return (
    <div className="rounded-lg border border-gray-200 overflow-hidden text-sm mt-2">
      {label && (
        <div className="bg-gray-50 px-3 py-1.5 text-xs font-medium text-gray-500 border-b border-gray-200">
          {label}
        </div>
      )}
      {wrong && (
        <div className="flex items-start gap-2 px-3 py-2 bg-red-50 border-b border-gray-100">
          <span className="text-red-500 font-bold shrink-0">✗</span>
          <span className="text-red-700 italic">{wrong}</span>
        </div>
      )}
      {right && (
        <div className="flex items-start gap-2 px-3 py-2 bg-green-50">
          <span className="text-green-600 font-bold shrink-0">✓</span>
          <span className="text-green-800 italic">{right}</span>
        </div>
      )}
    </div>
  );
}

function Section({ title, children }) {
  return (
    <div className="mb-8">
      <h3 className="font-bold text-gray-900 text-base mb-3 pb-2 border-b border-gray-100">{title}</h3>
      <div className="space-y-3">{children}</div>
    </div>
  );
}

function PhraseGrid({ phrases }) {
  return (
    <div className="grid sm:grid-cols-2 gap-2 mt-2">
      {phrases.map((p, i) => (
        <div key={i} className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm">
          <span className="font-medium text-primary-700 italic">{p.phrase}</span>
          {p.note && <p className="text-xs text-gray-500 mt-0.5">{p.note}</p>}
        </div>
      ))}
    </div>
  );
}

// ─── Grammar Tab ────────────────────────────────────────────────────────────

function GrammarTab() {
  return (
    <div>
      <Section title="1. Subject-Verb Agreement">
        <TipCard type="rule" title="'The number of' takes a singular verb">
          <p>Use a singular verb after "the number of" and a plural verb after "a number of".</p>
          <ExampleBox
            wrong="The number of students are increasing."
            right="The number of students is increasing."
          />
        </TipCard>
        <TipCard type="rule" title="Collective nouns">
          <p>Words like <em>government, team, society, majority</em> are singular in formal writing.</p>
          <ExampleBox
            wrong="The government are planning new reforms."
            right="The government is planning new reforms."
          />
        </TipCard>
      </Section>

      <Section title="2. Uncountable Nouns (Never use 'a' or add 's')">
        <TipCard type="warning" title="These nouns are ALWAYS uncountable">
          <p>
            <strong>information, advice, research, evidence, knowledge, equipment, furniture, accommodation, progress, news, work, travel, traffic, luggage, money</strong>
          </p>
          <ExampleBox
            wrong="She gave me many informations. / He did a good research."
            right="She gave me a lot of information. / He conducted thorough research."
          />
        </TipCard>
      </Section>

      <Section title="3. Articles (a / an / the / no article)">
        <TipCard type="rule" title="No article for general abstract concepts">
          <p>When making general statements about an entire category, use no article.</p>
          <ExampleBox
            wrong="The education is important for the society."
            right="Education is important for society."
          />
        </TipCard>
        <TipCard type="tip" title="Use 'the' for specific or second-mention nouns">
          <p>Use <strong>the</strong> when the noun is specific or already known to both reader and writer.</p>
          <ExampleBox right="The government should invest in the infrastructure of rural areas." />
        </TipCard>
      </Section>

      <Section title="4. Amount vs Number / Fewer vs Less">
        <TipCard type="rule" title="Countable vs uncountable distinction">
          <ul className="list-disc ml-4 space-y-1">
            <li><strong>number of</strong> + countable noun: <em>the number of cars, people, schools</em></li>
            <li><strong>amount of</strong> + uncountable noun: <em>the amount of water, money, time</em></li>
            <li><strong>fewer</strong> + countable noun: <em>fewer students, fewer jobs</em></li>
            <li><strong>less</strong> + uncountable noun: <em>less traffic, less pollution</em></li>
          </ul>
          <ExampleBox
            wrong="Less people are smoking. There is a large number of pollution."
            right="Fewer people are smoking. There is a large amount of pollution."
          />
        </TipCard>
      </Section>

      <Section title="5. Prepositions with Numbers (Task 1 Essential)">
        <TipCard type="rule" title="Increase/decrease BY vs TO vs FROM">
          <ul className="list-disc ml-4 space-y-1">
            <li><strong>by</strong> = the size of the change: <em>increased by 20%</em></li>
            <li><strong>to</strong> = the new value: <em>rose to 500</em></li>
            <li><strong>from … to</strong> = old value then new: <em>fell from 80 to 40</em></li>
          </ul>
          <ExampleBox
            wrong="Sales increased to 30% compared to last year."
            right="Sales increased by 30% compared to last year. / Sales rose to 1.3 million."
          />
        </TipCard>
      </Section>

      <Section title="6. -ing Form After Prepositions">
        <TipCard type="rule" title="Always use -ing (gerund) after a preposition">
          <p>In English, a verb following a preposition must be in gerund (-ing) form.</p>
          <ExampleBox
            wrong="Instead of to use cars, people should cycle."
            right="Instead of using cars, people should cycle."
          />
          <p className="mt-1.5">Common patterns: <em>by + -ing, without + -ing, after + -ing, before + -ing, interested in + -ing</em></p>
        </TipCard>
      </Section>

      <Section title="7. Comparative Forms">
        <TipCard type="warning" title="Never use double comparatives">
          <ExampleBox
            wrong="This method is more better / more easier / more simpler."
            right="This method is better / easier / simpler."
          />
        </TipCard>
        <TipCard type="rule" title="Comparatives with nouns use 'more' vs 'fewer/less'">
          <ExampleBox
            wrong="There are more less people in rural areas."
            right="There are fewer people in rural areas than in cities."
          />
        </TipCard>
      </Section>

      <Section title="8. Make vs Do">
        <TipCard type="rule" title="Key fixed collocations — learn these by heart">
          <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1 mt-1">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">MAKE</p>
              <ul className="list-disc ml-4 space-y-0.5 text-sm">
                <li>make a decision / choice</li>
                <li>make a mistake / error</li>
                <li>make an effort</li>
                <li>make progress</li>
                <li>make a profit / loss</li>
                <li>make a suggestion</li>
              </ul>
            </div>
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase mb-1">DO</p>
              <ul className="list-disc ml-4 space-y-0.5 text-sm">
                <li>do research / a study</li>
                <li>do damage / harm</li>
                <li>do your best</li>
                <li>do work / homework</li>
                <li>do an exercise</li>
                <li>do a course / degree</li>
              </ul>
            </div>
          </div>
        </TipCard>
      </Section>

      <Section title="9. Punctuation Rules">
        <TipCard type="rule" title="Semicolons and academic conjunctions">
          <ul className="list-disc ml-4 space-y-1">
            <li>Use a <strong>semicolon (;)</strong> to connect two closely related independent clauses without a conjunction.</li>
            <li><strong>However, Furthermore, Moreover, Nevertheless</strong> must be followed by a comma when used as sentence starters.</li>
            <li>Never start a sentence with <em>Also</em> in formal writing — use <em>Furthermore</em> or <em>In addition</em>.</li>
          </ul>
          <ExampleBox
            wrong="However it is important to consider the drawbacks."
            right="However, it is important to consider the drawbacks."
          />
        </TipCard>
      </Section>
    </div>
  );
}

// ─── Writing Tab ─────────────────────────────────────────────────────────────

function WritingTab() {
  return (
    <div>
      <Section title="Task 1 — Academic (Report Writing)">
        <TipCard type="star" title="Always write an Overview paragraph">
          <p>The overview is the most important paragraph in Task 1. Without it, you <strong>cannot</strong> score above Band 5 for Task Achievement.</p>
          <p className="mt-1">The overview summarises the <strong>main trends, patterns, or key features</strong> — not details.</p>
          <ExampleBox
            right="Overall, it is clear that [main trend]. Additionally, [second key feature]."
            label="Overview template"
          />
        </TipCard>
        <TipCard type="rule" title="4-paragraph structure for Task 1">
          <ol className="list-decimal ml-4 space-y-1">
            <li><strong>Introduction</strong> — Paraphrase the question (never copy it)</li>
            <li><strong>Overview</strong> — 2 main trends (no data here)</li>
            <li><strong>Body 1</strong> — Detailed description with specific data</li>
            <li><strong>Body 2</strong> — Further details / comparisons / exceptions</li>
          </ol>
        </TipCard>
        <TipCard type="tip" title="Trend language for graphs">
          <div className="grid sm:grid-cols-2 gap-x-4 gap-y-1 mt-1 text-sm">
            <div>
              <p className="font-semibold text-gray-600 text-xs uppercase mb-1">Going Up</p>
              <p>rose, increased, grew, surged, soared, climbed, jumped</p>
            </div>
            <div>
              <p className="font-semibold text-gray-600 text-xs uppercase mb-1">Going Down</p>
              <p>fell, declined, decreased, dropped, plummeted, dipped, slumped</p>
            </div>
            <div>
              <p className="font-semibold text-gray-600 text-xs uppercase mb-1">No Change</p>
              <p>remained stable/steady, levelled off, plateaued</p>
            </div>
            <div>
              <p className="font-semibold text-gray-600 text-xs uppercase mb-1">Speed</p>
              <p>rapidly, sharply, gradually, slightly, dramatically, moderately</p>
            </div>
          </div>
        </TipCard>
        <TipCard type="warning" title="Never give personal opinion in Task 1">
          <p>Task 1 is a factual description of data. Never write "I think", "In my opinion", or make judgements like "this is bad/good".</p>
        </TipCard>
      </Section>

      <Section title="Task 2 — Essay Writing">
        <TipCard type="star" title="PEEL paragraph structure">
          <p>Every body paragraph should follow this structure:</p>
          <ul className="list-disc ml-4 space-y-1 mt-1">
            <li><strong>P — Point:</strong> State your main idea/claim clearly.</li>
            <li><strong>E — Explanation:</strong> Explain WHY or HOW.</li>
            <li><strong>E — Evidence/Example:</strong> Support with a specific example, data, or case.</li>
            <li><strong>L — Link:</strong> Connect back to the question or transition forward.</li>
          </ul>
        </TipCard>
        <TipCard type="rule" title="4-paragraph structure for Task 2">
          <ol className="list-decimal ml-4 space-y-1">
            <li><strong>Introduction</strong> — Paraphrase topic + clear thesis statement</li>
            <li><strong>Body 1</strong> — First main argument (PEEL)</li>
            <li><strong>Body 2</strong> — Second argument or concession + rebuttal</li>
            <li><strong>Conclusion</strong> — Restate thesis, no new information</li>
          </ol>
        </TipCard>
        <TipCard type="tip" title="Paraphrase the question correctly">
          <p>Never copy the question word-for-word. Use synonyms and change the sentence structure.</p>
          <ExampleBox
            wrong="Nowadays, many people think that the government should control what we eat."
            right="In contemporary society, there is growing debate over whether governments ought to regulate citizens' dietary choices."
          />
        </TipCard>
        <TipCard type="tip" title="Know your question types">
          <ul className="list-disc ml-4 space-y-1">
            <li><strong>Agree/Disagree:</strong> Give your clear position in the introduction.</li>
            <li><strong>Discuss both views:</strong> Present both sides, then give your opinion.</li>
            <li><strong>Advantages/Disadvantages:</strong> ALWAYS state which outweighs the other.</li>
            <li><strong>Problem/Cause + Solution:</strong> Identify causes clearly before proposing solutions.</li>
            <li><strong>Two-part question:</strong> Answer BOTH parts or you'll lose marks.</li>
          </ul>
        </TipCard>
        <TipCard type="warning" title="Common mistakes that cost Band points">
          <ul className="list-disc ml-4 space-y-1">
            <li>Using contractions (<em>don't, can't, it's</em>) — always write in full.</li>
            <li>Bullet points or numbered lists — always use full paragraphs.</li>
            <li>Starting every sentence with "I" — use impersonal structures.</li>
            <li>Repeating the same word — use synonyms and pronouns.</li>
            <li>Writing under 250 words — you will be penalised.</li>
          </ul>
        </TipCard>
      </Section>

      <Section title="Useful Academic Phrases">
        <TipCard type="tip" title="High-scoring sentence starters & linkers">
          <div className="grid sm:grid-cols-2 gap-2 mt-2">
            {[
              { phrase: 'It is widely acknowledged that…', note: 'Introduce a general truth' },
              { phrase: 'A growing body of evidence suggests…', note: 'Reference research' },
              { phrase: 'This can be attributed to…', note: 'Give a cause' },
              { phrase: 'While it is true that…, nevertheless…', note: 'Concession + rebuttal' },
              { phrase: 'Furthermore, it should be noted that…', note: 'Add a point formally' },
              { phrase: 'In contrast to this viewpoint…', note: 'Introduce the other side' },
              { phrase: 'The consequences of this are far-reaching…', note: 'Introduce effects' },
              { phrase: 'On balance, the advantages outweigh…', note: 'Conclusions' },
            ].map((p, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm">
                <p className="font-medium text-primary-700 italic">{p.phrase}</p>
                <p className="text-xs text-gray-500 mt-0.5">{p.note}</p>
              </div>
            ))}
          </div>
        </TipCard>
      </Section>
    </div>
  );
}

// ─── Speaking Tab ────────────────────────────────────────────────────────────

function SpeakingTab() {
  return (
    <div>
      <Section title="Part 1 — Interview (4–5 mins)">
        <TipCard type="star" title="A-R-E Formula for every answer">
          <p>Never give a one-word answer. Use the A-R-E formula:</p>
          <ul className="list-disc ml-4 space-y-1 mt-1">
            <li><strong>A — Answer:</strong> Answer the question directly.</li>
            <li><strong>R — Reason:</strong> Give a reason or explanation.</li>
            <li><strong>E — Example:</strong> Add a specific example from your life.</li>
          </ul>
          <ExampleBox
            wrong="Do you like reading? → Yes, I do."
            right="Do you like reading? → Yes, I really enjoy it. Reading helps me relax and expand my vocabulary. For example, I recently finished a novel that really changed my perspective on modern society."
          />
        </TipCard>
        <TipCard type="tip" title="Useful fillers (buy yourself thinking time)">
          <PhraseGrid phrases={[
            { phrase: 'That\'s a really interesting question…', note: 'Buys 2 seconds' },
            { phrase: 'Let me think about that for a moment…', note: 'Sounds natural, not hesitant' },
            { phrase: 'Well, to be honest…', note: 'Natural spoken transition' },
            { phrase: 'As a matter of fact…', note: 'Introduces a specific point' },
          ]} />
        </TipCard>
      </Section>

      <Section title="Part 2 — Long Turn / Cue Card (1–2 mins)">
        <TipCard type="rule" title="Use all 1 minute of preparation time">
          <p>Write quick notes on the cue card — a few key words for each bullet point. Do not write full sentences; just prompts.</p>
        </TipCard>
        <TipCard type="tip" title="Structure your 2-minute talk">
          <ol className="list-decimal ml-4 space-y-1">
            <li><strong>Introduction:</strong> Set the scene (<em>"I'd like to talk about…"</em>)</li>
            <li><strong>Cover the bullet points</strong> — address each one clearly</li>
            <li><strong>Explanation + feeling:</strong> Always include <em>how you felt</em> or <em>why it was memorable</em></li>
            <li><strong>Conclusion:</strong> End clearly (<em>"That's why this [person/place/event] is so significant to me."</em>)</li>
          </ol>
        </TipCard>
        <TipCard type="warning" title="Don't stop early">
          <p>You must speak for the full 2 minutes. If you finish early, expand on your feelings, add more details, or discuss the impact. The examiner will not help you.</p>
        </TipCard>
      </Section>

      <Section title="Part 3 — Discussion (4–5 mins)">
        <TipCard type="star" title="O-R-E-C Formula for extended answers">
          <p>Part 3 questions are abstract and complex. Use O-R-E-C:</p>
          <ul className="list-disc ml-4 space-y-1 mt-1">
            <li><strong>O — Opinion:</strong> State your view clearly.</li>
            <li><strong>R — Reason:</strong> Explain why you think this.</li>
            <li><strong>E — Evidence/Example:</strong> Give data, a case, or a scenario.</li>
            <li><strong>C — Counter-argument or Conclusion:</strong> Acknowledge another side or wrap up.</li>
          </ul>
          <ExampleBox
            right="In my view, governments should invest more in public transport. This is because private car usage contributes significantly to air pollution. For instance, cities like Oslo and Singapore have shown that heavy investment in metro systems dramatically reduces congestion. However, in rural areas, this may not always be a viable solution."
            label="O-R-E-C in action"
          />
        </TipCard>
        <TipCard type="tip" title="How to start Part 3 answers">
          <PhraseGrid phrases={[
            { phrase: 'That\'s a thought-provoking question…', note: 'Opens strong' },
            { phrase: 'From my perspective, I believe that…', note: 'States clear opinion' },
            { phrase: 'It really depends on the situation, but generally…', note: 'Shows nuance' },
            { phrase: 'While there are arguments on both sides…', note: 'Shows balanced thinking' },
            { phrase: 'I think this varies considerably depending on…', note: 'Shows sophistication' },
            { phrase: 'In an ideal world, one would expect…', note: 'Hypothetical structure' },
          ]} />
        </TipCard>
        <TipCard type="tip" title="How to extend your answer">
          <PhraseGrid phrases={[
            { phrase: '…and what\'s more, …', note: 'Add a connected point' },
            { phrase: '…not only that, but also…', note: 'Extend with emphasis' },
            { phrase: '…which inevitably leads to…', note: 'Show cause-effect' },
            { phrase: '…and this is particularly evident when…', note: 'Introduce an example' },
            { phrase: '…although I would concede that…', note: 'Add nuance/counterpoint' },
            { phrase: '…ultimately, the key issue here is…', note: 'Bring it back to focus' },
          ]} />
        </TipCard>
        <TipCard type="tip" title="How to end your answer naturally">
          <PhraseGrid phrases={[
            { phrase: 'So, all things considered, I believe…', note: 'Wraps up your point' },
            { phrase: 'That\'s my take on the matter, anyway.', note: 'Natural spoken ending' },
            { phrase: '…and that\'s precisely why I feel so strongly about this.', note: 'Emphatic close' },
          ]} />
        </TipCard>
      </Section>

      <Section title="Band 7+ Vocabulary for Speaking">
        <TipCard type="star" title="Idiomatic expressions (use 1-2 per test)">
          <div className="grid sm:grid-cols-2 gap-2 mt-2">
            {[
              { phrase: 'a double-edged sword', note: 'Something with both benefits and drawbacks' },
              { phrase: 'a vicious cycle', note: 'A problem that keeps causing itself' },
              { phrase: 'go hand in hand', note: 'Two things closely connected' },
              { phrase: 'stand the test of time', note: 'Remain valuable or valid over years' },
              { phrase: 'bridge the gap', note: 'Reduce a difference or inequality' },
              { phrase: 'a game changer', note: 'Something that completely changes a situation' },
            ].map((p, i) => (
              <div key={i} className="bg-white border border-gray-200 rounded-lg px-3 py-2 text-sm">
                <p className="font-medium text-violet-700 italic">{p.phrase}</p>
                <p className="text-xs text-gray-500 mt-0.5">{p.note}</p>
              </div>
            ))}
          </div>
        </TipCard>
        <TipCard type="warning" title="Things that hurt your Speaking score">
          <ul className="list-disc ml-4 space-y-1">
            <li>Memorised, scripted-sounding answers — examiners will rephrase the question.</li>
            <li>Long silences — use a filler phrase instead of going silent.</li>
            <li>Always using the same linkers (<em>and, but, also</em>) — vary your connectors.</li>
            <li>Repeating the same vocabulary — use synonyms.</li>
            <li>Answering too briefly — aim for 3–5 sentences per Part 1 answer.</li>
          </ul>
        </TipCard>
      </Section>
    </div>
  );
}

// ─── Reading Tab ─────────────────────────────────────────────────────────────

function ReadingTab() {
  return (
    <div>
      <Section title="Time Management (60 minutes total)">
        <TipCard type="star" title="Spend exactly 20 minutes per passage">
          <p>There are 3 passages, each worth the same number of marks. Do not spend 30 mins on Passage 1 and rush Passage 3.</p>
          <ul className="list-disc ml-4 mt-1 space-y-1">
            <li><strong>Minutes 0–3:</strong> Skim the passage for overall meaning</li>
            <li><strong>Minutes 3–18:</strong> Answer questions, scanning for specific info</li>
            <li><strong>Minutes 18–20:</strong> Review and move on — do NOT get stuck</li>
          </ul>
        </TipCard>
        <TipCard type="warning" title="Never read every word of the passage first">
          <p>Spending 10 minutes reading the whole passage before looking at questions wastes time. Go straight to the questions, then scan the passage for answers.</p>
        </TipCard>
      </Section>

      <Section title="Skimming vs Scanning">
        <TipCard type="rule" title="Skim for general meaning (30 seconds)">
          <p>Read only: the title, subheadings, the first sentence of each paragraph, and the last paragraph. This gives you the structure and topic without reading everything.</p>
        </TipCard>
        <TipCard type="rule" title="Scan for specific information">
          <p>When answering questions, look for <strong>keywords</strong> from the question in the passage — names, dates, numbers, capital letters. Your eyes move fast; don't read every word.</p>
          <ExampleBox
            right="Question asks about 'Dr Smith's 2019 findings' → scan for 'Smith', '2019', or the paragraph discussing findings."
            label="Scanning example"
          />
        </TipCard>
      </Section>

      <Section title="True / False / Not Given (Most Difficult Question Type)">
        <TipCard type="star" title="The three-way distinction explained">
          <ul className="list-disc ml-4 space-y-1">
            <li><strong>TRUE:</strong> The passage clearly states this information.</li>
            <li><strong>FALSE:</strong> The passage clearly contradicts this statement.</li>
            <li><strong>NOT GIVEN:</strong> The passage neither confirms nor contradicts it — the topic may not even be mentioned.</li>
          </ul>
        </TipCard>
        <TipCard type="warning" title="NOT GIVEN ≠ False">
          <p>The most common mistake. If you cannot find the information in the passage, it is NOT GIVEN — not False. False requires the passage to actively contradict the statement.</p>
          <ExampleBox
            wrong="I can't find it, so it must be False."
            right="I can't find it anywhere in the passage → NOT GIVEN."
          />
        </TipCard>
        <TipCard type="tip" title="Strategy for T/F/NG questions">
          <ol className="list-decimal ml-4 space-y-1">
            <li>Identify the keywords in the statement.</li>
            <li>Find that section in the passage.</li>
            <li>Compare the statement to the passage word by word.</li>
            <li>If not found after a thorough search → NOT GIVEN.</li>
          </ol>
        </TipCard>
      </Section>

      <Section title="Matching Headings">
        <TipCard type="tip" title="Strategy — read paragraph first, then match">
          <ol className="list-decimal ml-4 space-y-1">
            <li>Read the list of headings first to understand what themes exist.</li>
            <li>Read each paragraph and identify its <strong>main idea</strong> (usually in the first 1–2 sentences).</li>
            <li>Match the main idea to the most fitting heading.</li>
            <li>Eliminate headings you've already used.</li>
          </ol>
        </TipCard>
        <TipCard type="warning" title="Don't match on a single keyword">
          <p>A heading might contain a word that also appears in a paragraph, but the paragraph's <em>main point</em> is different. Always match the overall idea, not just one word.</p>
        </TipCard>
      </Section>

      <Section title="Multiple Choice Questions">
        <TipCard type="tip" title="Use process of elimination">
          <ol className="list-decimal ml-4 space-y-1">
            <li>Find the relevant section of the passage (use keywords).</li>
            <li>Read that section carefully.</li>
            <li>Eliminate options that are clearly wrong or not mentioned.</li>
            <li>Be aware of <em>distractors</em> — options that use words from the passage but change the meaning.</li>
          </ol>
        </TipCard>
      </Section>

      <Section title="Summary / Gap-Fill Questions">
        <TipCard type="rule" title="Always check the word limit">
          <p>The instruction will say "NO MORE THAN TWO WORDS" or "ONE WORD ONLY". Exceeding the limit = wrong answer, even if the content is correct. Numbers written as digits count as one word.</p>
        </TipCard>
        <TipCard type="tip" title="The answer is always in the passage — verbatim">
          <p>For gap-fill and summary completion, the answer uses the <strong>exact words</strong> from the passage. Never paraphrase — copy the word(s) exactly as written.</p>
        </TipCard>
      </Section>

      <Section title="Vocabulary Strategy for Reading">
        <TipCard type="tip" title="Don't stop at unknown words">
          <p>You will not know every word. Use context clues: look at the sentence before and after. Ask yourself: is this word positive or negative? Is it a noun, verb, or adjective? The meaning can usually be inferred from context.</p>
        </TipCard>
        <TipCard type="tip" title="Paraphrase awareness">
          <p>The passage and the question will <strong>never use the same words</strong>. The question paraphrases the passage. Train yourself to spot synonyms:</p>
          <ExampleBox
            right="Question: 'the author believes children learn better outdoors' → Passage: 'the researcher suggests that outdoor environments enhance children's learning outcomes'"
            label="Paraphrase in action"
          />
        </TipCard>
      </Section>
    </div>
  );
}

// ─── Listening Tab ────────────────────────────────────────────────────────────

function ListeningTab() {
  return (
    <div>
      <Section title="Before the Recording Plays">
        <TipCard type="star" title="Use the preparation time to predict answers">
          <p>You are given 30–45 seconds to read the questions before each section. Use this time to:</p>
          <ul className="list-disc ml-4 mt-1 space-y-1">
            <li>Identify what <strong>type of information</strong> you need (a name? a number? a date? an opinion?)</li>
            <li>Predict the <strong>word type</strong> that fits the gap (noun, verb, adjective)</li>
            <li>Underline keywords in the questions to focus your listening</li>
            <li>Notice any word limits ("NO MORE THAN TWO WORDS")</li>
          </ul>
        </TipCard>
      </Section>

      <Section title="During the Recording">
        <TipCard type="rule" title="The questions follow the order of the recording">
          <p>Answers always appear in the same order as the questions. If you miss an answer, leave it and move on — do not get stuck and miss the next answers too.</p>
        </TipCard>
        <TipCard type="tip" title="Listen for signpost language">
          <p>Speakers signal important information. Listen for phrases like:</p>
          <PhraseGrid phrases={[
            { phrase: 'The main reason is…', note: 'Answer coming' },
            { phrase: 'What I mean is…', note: 'Clarification / rephrasing' },
            { phrase: 'Actually, it\'s…', note: 'Correction — write this, not the first thing said' },
            { phrase: 'I\'d recommend…', note: 'Opinion / suggestion answer' },
            { phrase: 'The deadline/price/time is…', note: 'Factual answer coming' },
            { phrase: 'However / but / although…', note: 'The real answer follows the contrast' },
          ]} />
        </TipCard>
        <TipCard type="warning" title="Watch out for changes and corrections">
          <p>Speakers often say something and then correct themselves. The <strong>corrected version</strong> is the answer.</p>
          <ExampleBox
            wrong="Speaker says 'Tuesday' first → you write Tuesday."
            right="Speaker says 'Tuesday... actually, Wednesday' → write Wednesday."
          />
        </TipCard>
      </Section>

      <Section title="Common Traps">
        <TipCard type="warning" title="Spelling counts — one mistake = wrong">
          <p>Write answers clearly and check spelling during the transfer time. These words are commonly misspelled in IELTS:</p>
          <div className="grid sm:grid-cols-3 gap-2 mt-2">
            {['accommodation', 'necessary', 'environment', 'government', 'business', 'certificate', 'committee', 'separate', 'beginning'].map(w => (
              <div key={w} className="bg-white border border-gray-200 rounded-lg px-3 py-1.5 text-sm font-medium text-gray-700">{w}</div>
            ))}
          </div>
        </TipCard>
        <TipCard type="warning" title="Numbers and dates — write them correctly">
          <ul className="list-disc ml-4 space-y-1">
            <li>Dates: <em>the 5th of March</em> → write <strong>5th March</strong> or <strong>March 5th</strong> (both accepted)</li>
            <li>Phone numbers: write exactly as spoken — <strong>0800 442 112</strong></li>
            <li>Prices: <em>twelve fifty</em> → <strong>£12.50</strong></li>
            <li>Fractions/percentages: <em>a quarter</em> → <strong>25%</strong> or <strong>1/4</strong> (both accepted)</li>
          </ul>
        </TipCard>
        <TipCard type="warning" title="Distractors — the first answer mentioned is often wrong">
          <p>In Part 3 especially, speakers discuss and reject options before settling on a final answer. Always wait to hear the <em>final decision</em> before writing.</p>
        </TipCard>
      </Section>

      <Section title="Section by Section Strategy">
        <TipCard type="rule" title="Know what each section looks like">
          <ul className="list-disc ml-4 space-y-1">
            <li><strong>Section 1</strong> — Two people, everyday context (booking, enquiry). Gap-fill. <em>Easiest.</em></li>
            <li><strong>Section 2</strong> — One speaker, monologue (tour, presentation). Map/diagram labelling. <em>Easy–Medium.</em></li>
            <li><strong>Section 3</strong> — 2–3 speakers, academic discussion. Multiple choice, matching. <em>Hard — many distractors.</em></li>
            <li><strong>Section 4</strong> — One speaker, academic lecture. Note completion, summary. <em>Hardest — complex vocabulary.</em></li>
          </ul>
        </TipCard>
      </Section>

      <Section title="Transfer Time">
        <TipCard type="tip" title="You get 10 minutes to transfer answers to the answer sheet">
          <p>Use this time wisely:</p>
          <ul className="list-disc ml-4 space-y-1">
            <li>Check spelling carefully on every answer</li>
            <li>Make sure you have not exceeded word limits</li>
            <li>Capitalise proper nouns (names, places)</li>
            <li>Never leave a blank — guess if you have to (no penalty for wrong answers)</li>
          </ul>
        </TipCard>
      </Section>
    </div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────

export default function IELTSTips() {
  const [activeTab, setActiveTab] = useState('grammar');

  return (
    <div className="animate-fade-in">
      {/* Header */}
      <div className="mb-6">
        <h1 className="page-title">IELTS Tips</h1>
        <p className="page-subtitle">Grammar rules, writing strategies, and speaking techniques from the IELTS guide</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 p-1 bg-gray-100 rounded-xl mb-6 w-fit">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              activeTab === id
                ? 'bg-white text-primary-700 shadow-sm'
                : 'text-gray-500 hover:text-gray-700'
            }`}
          >
            <Icon size={15} />
            {label}
          </button>
        ))}
      </div>

      {/* Tab content */}
      <div>
        {activeTab === 'grammar' && <GrammarTab />}
        {activeTab === 'writing' && <WritingTab />}
        {activeTab === 'speaking' && <SpeakingTab />}
        {activeTab === 'reading' && <ReadingTab />}
        {activeTab === 'listening' && <ListeningTab />}
      </div>
    </div>
  );
}
