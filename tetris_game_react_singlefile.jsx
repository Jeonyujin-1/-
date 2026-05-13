export default function TetrisGame() {
  return (
    <div className="min-h-screen bg-black text-white flex items-center justify-center p-6">
      <div className="text-center max-w-2xl">
        <h1 className="text-5xl font-bold mb-4">Tetris</h1>
        <p className="text-lg text-gray-300 mb-6">
          방향키로 블록을 움직이고, 아래 방향키로 빠르게 내릴 수 있습니다.
        </p>

        <iframe
          title="Tetris"
          srcDoc={`
            <!DOCTYPE html>
            <html>
            <head>
              <style>
                body {
                  margin: 0;
                  background: #111;
                  display: flex;
                  justify-content: center;
                  align-items: center;
                  height: 100vh;
                  overflow: hidden;
                  font-family: Arial;
                }
                canvas {
                  border: 4px solid white;
                  background: black;
                }
              </style>
            </head>
            <body>
              <canvas id="game" width="240" height="400"></canvas>

              <script>
                const canvas = document.getElementById('game');
                const context = canvas.getContext('2d');
                context.scale(20, 20);

                function arenaSweep() {
                  outer: for (let y = arena.length - 1; y > 0; --y) {
                    for (let x = 0; x < arena[y].length; ++x) {
                      if (arena[y][x] === 0) {
                        continue outer;
                      }
                    }
                    const row = arena.splice(y, 1)[0].fill(0);
                    arena.unshift(row);
                    ++y;
                    player.score += 10;
                  }
                }

                function collide(arena, player) {
                  const [m, o] = [player.matrix, player.pos];
                  for (let y = 0; y < m.length; ++y) {
                    for (let x = 0; x < m[y].length; ++x) {
                      if (m[y][x] !== 0 &&
                          (arena[y + o.y] &&
                           arena[y + o.y][x + o.x]) !== 0) {
                        return true;
                      }
                    }
                  }
                  return false;
                }

                function createMatrix(w, h) {
                  const matrix = [];
                  while (h--) {
                    matrix.push(new Array(w).fill(0));
                  }
                  return matrix;
                }

                function createPiece(type) {
                  if (type === 'T') {
                    return [
                      [0,0,0],
                      [1,1,1],
                      [0,1,0],
                    ];
                  } else if (type === 'O') {
                    return [
                      [2,2],
                      [2,2],
                    ];
                  } else if (type === 'L') {
                    return [
                      [0,3,0],
                      [0,3,0],
                      [0,3,3],
                    ];
                  } else if (type === 'J') {
                    return [
                      [0,4,0],
                      [0,4,0],
                      [4,4,0],
                    ];
                  } else if (type === 'I') {
                    return [
                      [0,5,0,0],
                      [0,5,0,0],
                      [0,5,0,0],
                      [0,5,0,0],
                    ];
                  } else if (type === 'S') {
                    return [
                      [0,6,6],
                      [6,6,0],
                      [0,0,0],
                    ];
                  } else if (type === 'Z') {
                    return [
                      [7,7,0],
                      [0,7,7],
                      [0,0,0],
                    ];
                  }
                }

                function drawMatrix(matrix, offset) {
                  matrix.forEach((row, y) => {
                    row.forEach((value, x) => {
                      if (value !== 0) {
                        context.fillStyle = colors[value];
                        context.fillRect(x + offset.x,
                                         y + offset.y,
                                         1, 1);
                      }
                    });
                  });
                }

                function draw() {
                  context.fillStyle = '#000';
                  context.fillRect(0, 0, canvas.width, canvas.height);

                  drawMatrix(arena, {x:0, y:0});
                  drawMatrix(player.matrix, player.pos);
                }

                function merge(arena, player) {
                  player.matrix.forEach((row, y) => {
                    row.forEach((value, x) => {
                      if (value !== 0) {
                        arena[y + player.pos.y][x + player.pos.x] = value;
                      }
                    });
                  });
                }

                function playerDrop() {
                  player.pos.y++;
                  if (collide(arena, player)) {
                    player.pos.y--;
                    merge(arena, player);
                    playerReset();
                    arenaSweep();
                  }
                  dropCounter = 0;
                }

                function playerMove(dir) {
                  player.pos.x += dir;
                  if (collide(arena, player)) {
                    player.pos.x -= dir;
                  }
                }

                function playerReset() {
                  const pieces = 'ILJOTSZ';
                  player.matrix = createPiece(
                    pieces[pieces.length * Math.random() | 0]);
                  player.pos.y = 0;
                  player.pos.x =
                    (arena[0].length / 2 | 0) -
                    (player.matrix[0].length / 2 | 0);

                  if (collide(arena, player)) {
                    arena.forEach(row => row.fill(0));
                    player.score = 0;
                  }
                }

                function rotate(matrix) {
                  for (let y = 0; y < matrix.length; ++y) {
                    for (let x = 0; x < y; ++x) {
                      [matrix[x][y], matrix[y][x]] =
                      [matrix[y][x], matrix[x][y]];
                    }
                  }
                  matrix.forEach(row => row.reverse());
                }

                function playerRotate() {
                  const pos = player.pos.x;
                  let offset = 1;
                  rotate(player.matrix);
                  while (collide(arena, player)) {
                    player.pos.x += offset;
                    offset = -(offset + (offset > 0 ? 1 : -1));
                    if (offset > player.matrix[0].length) {
                      rotate(player.matrix);
                      rotate(player.matrix);
                      rotate(player.matrix);
                      player.pos.x = pos;
                      return;
                    }
                  }
                }

                let dropCounter = 0;
                let dropInterval = 1000;
                let lastTime = 0;

                function update(time = 0) {
                  const deltaTime = time - lastTime;
                  lastTime = time;

                  dropCounter += deltaTime;
                  if (dropCounter > dropInterval) {
                    playerDrop();
                  }

                  draw();
                  requestAnimationFrame(update);
                }

                document.addEventListener('keydown', event => {
                  if (event.keyCode === 37) {
                    playerMove(-1);
                  } else if (event.keyCode === 39) {
                    playerMove(1);
                  } else if (event.keyCode === 40) {
                    playerDrop();
                  } else if (event.keyCode === 38) {
                    playerRotate();
                  }
                });

                const colors = [
                  null,
                  '#FF0D72',
                  '#0DC2FF',
                  '#0DFF72',
                  '#F538FF',
                  '#FF8E0D',
                  '#FFE138',
                  '#3877FF',
                ];

                const arena = createMatrix(12, 20);

                const player = {
                  pos: {x: 0, y: 0},
                  matrix: null,
                  score: 0,
                };

                playerReset();
                update();
              <\/script>
            </body>
            </html>
          `}
          className="w-[260px] h-[420px] border-0 rounded-2xl shadow-2xl"
        />
      </div>
    </div>
  );
}
