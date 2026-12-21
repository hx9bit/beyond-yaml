-- Total active agents after n rounds, starting with none.
def oddSum : Nat → Nat
  | 0 => 0
  | n + 1 => oddSum n + (2 * n + 1)

theorem oddSum_eq_square (n : Nat) : oddSum n = n * n := by
  induction n with
  | zero => rfl
  | succ n ih =>
    -- Round n + 1 launches 2 * n + 1 new agents.
    rw [oddSum, ih, Nat.mul_succ, Nat.succ_mul, Nat.two_mul]
    simp only [Nat.succ_eq_add_one, Nat.add_assoc]
