// Owner: Dev A (א)

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  LabelList,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Target } from 'lucide-react';
import Card from '../../components/Card.jsx';
import { CHART_COLORS, formatScore } from '../../constants.js';
import styles from './TopicChart.module.css';

const PERCENT_TICKS = [0, 25, 50, 75, 100];
const axisTick = { fill: CHART_COLORS.text, fontSize: 13 };

// The topic with the lowest score. Topics with no answers yet (score null) are not counted.
export function findWeakestTopic(topics) {
  return topics
    .filter((topic) => topic.score !== null)
    .reduce((weakest, topic) => (!weakest || topic.score < weakest.score ? topic : weakest), null);
}

// "Performance by topic": a bar for each topic, the weakest one in another color.
// topics: [{ _id, name, score }] from the analytics route
export default function TopicChart({ topics }) {
  const tested = topics.filter((topic) => topic.score !== null);
  const notTested = topics.filter((topic) => topic.score === null);
  const weakest = findWeakestTopic(topics);

  return (
    <>
      <Card>
        <div className="stack">
          <h3>Performance by topic</h3>

          <div className={styles.chart}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tested} margin={{ top: 28, right: 8, bottom: 0, left: -12 }}>
                <CartesianGrid vertical={false} stroke={CHART_COLORS.grid} />
                <XAxis
                  dataKey="name"
                  tick={axisTick}
                  tickLine={false}
                  axisLine={{ stroke: CHART_COLORS.grid }}
                />
                <YAxis
                  domain={[0, 100]}
                  ticks={PERCENT_TICKS}
                  tickFormatter={(value) => `${value}%`}
                  tick={axisTick}
                  tickLine={false}
                  axisLine={false}
                />
                <Tooltip
                  cursor={{ fill: 'var(--color-track)', fillOpacity: 0.35 }}
                  formatter={(value) => [formatScore(value), 'Score']}
                  contentStyle={{
                    background: 'var(--color-sidebar)',
                    border: '1px solid var(--color-border)',
                    borderRadius: 'var(--radius-sm)',
                  }}
                  labelStyle={{ color: 'var(--color-text)' }}
                  itemStyle={{ color: 'var(--color-text-soft)' }}
                />
                <Bar dataKey="score" maxBarSize={80} radius={[4, 4, 0, 0]}>
                  {tested.map((topic) => (
                    <Cell
                      key={topic._id}
                      fill={topic._id === weakest?._id ? CHART_COLORS.weakest : CHART_COLORS.bar}
                    />
                  ))}
                  <LabelList
                    dataKey="score"
                    position="top"
                    formatter={formatScore}
                    className={styles.barLabel}
                  />
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          {notTested.length > 0 && (
            <p className="hint">
              Not tested yet: {notTested.map((topic) => topic.name).join(', ')}
            </p>
          )}
        </div>
      </Card>

      {weakest && (
        <Card highlight>
          <p className={styles.weakest}>
            <Target size={20} className={styles.weakestIcon} aria-hidden="true" />
            Weakest topic: <strong>{weakest.name}</strong>
          </p>
        </Card>
      )}
    </>
  );
}
