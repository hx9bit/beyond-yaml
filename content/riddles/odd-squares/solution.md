Round $n$ adds $2n-1$ agents. Since every agent stays online, the total after $N$ rounds is the sum of all launches so far. We want to prove

$$
\sum_{n=1}^{N}(2n-1)=N^2.
$$

### Base case

For $N=1$, the scheduler launches exactly one agent.

$$
2\cdot 1-1=1=1^2.
$$

The first round is enough to start the induction. As a quick check, round two brings the total to $1+3=4=2^2$.

### Inductive hypothesis

Assume that for some positive integer $k$, the total after round $k$ is

$$
\sum_{n=1}^{k}(2n-1)=k^2.
$$

### Inductive step

Round $k+1$ adds $2(k+1)-1=2k+1$ new agents. Separate those launches from the earlier rounds and use the hypothesis.

$$
\begin{aligned}
\sum_{n=1}^{k+1}(2n-1)
&= \sum_{n=1}^{k}(2n-1) + 2k+1 \\
&= k^2 + 2k + 1 \\
&= (k+1)^2.
\end{aligned}
$$

The formula holds for the first round, and whenever it holds for one round, it holds for the next. By mathematical induction, the total is $N^2$ for every positive integer $N$.

**The report checks out.** After 100 rounds, mission control should expect $100^2 = 10{,}000$ agents online.
