const cols = 18,
  rows = 11;
const directions: Record<string, number> = {
  ArrowUp: -cols,
  ArrowDown: cols,
  ArrowLeft: -1,
  ArrowRight: 1,
};
function initial() {
  return {
    body: [95, 94, 93],
    food: 99,
    dir: 1,
    next: 1,
    x: 320,
    y: 0,
    velocity: 0,
    score: 0,
    over: false,
  };
}
type State = ReturnType<typeof initial>;
function snake(s: State) {
  s.dir = s.next;
  const head = s.body[0],
    n = head + s.dir;
  const eat = n === s.food;
  if (
    n < 0 ||
    n >= cols * rows ||
    Math.abs((n % cols) - (head % cols)) > 1 ||
    s.body.slice(0, -1).includes(n)
  ) {
    s.over = true;
    return;
  }
  s.body = [n, ...s.body];
  if (!eat) {
    s.body.pop();
    return;
  }
  s.score++;
  const free = Array.from({ length: cols * rows }, (_, i) => i).filter(
    (i) => !s.body.includes(i),
  );
  if (!free.length) {
    s.over = true;
    s.food = -1;
  } else s.food = free[Math.floor(Math.random() * free.length)];
}
function dash(s: State, dt: number) {
  s.x -= dt * Math.min(270, 150 + s.score * 7);
  s.y = Math.max(0, s.y + s.velocity * dt);
  s.velocity = s.y ? s.velocity - 650 * dt : 0;
  if (s.x < 62 && s.x + 15 > 39 && s.y < 18) s.over = true;
  if (s.x < -16) {
    s.x = 320 + Math.random() * 65;
    s.score++;
  }
}
export { cols, directions, initial, snake, dash };
