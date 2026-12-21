## Problem

# The agents of Outpost Zero

A dust storm cuts the link to Outpost Zero on Mars. When the signal returns, mission control gets one line from the station’s AI scheduler.

> Round 100 complete. 10,000 agents online.

The scheduler started with no agents. In the first round it launched one AI agent to analyze sensor readings. In the second it launched three more, then five more in the third. Each round launches two more agents than the previous round, and every agent stays online.

The storm wiped out the launch history. Replaying all 100 rounds would tie up the station’s computers just when the science team needs them.

**Can mission control trust the count?** Find a shortcut that gives the number of agents online at the end of any round. Convince the engineers it will always work.

## Hint

### Rebuild just a few rounds

Draw two columns. In the first, record how many agents **launch this round**. In the second, record how many are **online in total**.

For example, round three launches five agents, but four are already online. That gives nine in total. Fill in rounds four and five before reading on.

<details>
<summary>What pattern should I look for?</summary>

Read the totals down the second column. You should get $1, 4, 9, 16, 25$. What operation turns each round number into the corresponding total?

Try working backwards, too. If you predict the totals for two consecutive rounds, their difference must be exactly the number of agents launched in the later round.

</details>

<details>
<summary>How can I prove the pattern continues?</summary>

Use **mathematical induction** to prove that after $N$ rounds, exactly $N^2$ agents are online for every positive integer $N$. Then check the scheduler’s report.

Start with round one. Next, suppose the count is correct after some round $k$. What does the launch rule tell you about round $k+1$?

Compare the number of new agents with $(k+1)^2-k^2$. If they match, a correct prediction for one round guarantees a correct prediction for the next.

</details>

## Solution

Let $A(n)$ be the number of agents online after $n$ rounds. We prove by induction that $A(n)=n^2$.

**Base case.** $A(1)=1=1^2$.

**Inductive step.** Assume $A(k)=k^2$. Round $k+1$ adds $2(k+1)-1=2k+1$ agents, so

$$
\begin{aligned}
A(k+1) &= A(k)+2k+1 \\
       &= k^2+2k+1 \\
       &= (k+1)^2.
\end{aligned}
$$

Thus $A(n)=n^2$ for every positive integer $n$.

The report is correct because $A(100)=100^2=10{,}000$.

## Lean source

[Formal proof](Proof.lean)
