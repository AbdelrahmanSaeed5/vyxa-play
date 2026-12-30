// Stable IDs keep previous progress, while Secret Signal receives a fresh ID.
export const gameOrder=[12,1,3,7,5,6,8];
export const activeGame=id=>gameOrder.includes(id);
export const scoreKeys=stats=>Object.keys(stats.scores||{}).filter(k=>activeGame(Number(k.split("-")[0])));
export const recentGames=stats=>(stats.recent||[]).filter(activeGame);
export const continueGame=stats=>activeGame(stats.last?.[0])?stats.last[0]:(recentGames(stats)[0]??12);
