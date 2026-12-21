# The agents of Outpost Zero

A dust storm cuts the link to Outpost Zero on Mars. When the signal returns, mission control gets one line from the station’s AI scheduler.

> Round 100 complete. 10,000 agents online.

The scheduler started with no agents. In the first round it launched one AI agent to analyze sensor readings. In the second it launched three more, then five more in the third. Each round launches two more agents than the previous round, and every agent stays online.

An engineer suspects the scheduler simply squared the round number. Could that shortcut really give the exact count every time?

**Use mathematical induction** to prove that after $N$ rounds, exactly $N^2$ agents are online for every positive integer $N$. Then check the scheduler’s report.
