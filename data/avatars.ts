export const avatarOptions = [
  '🙂',
  '😎',
  '🤠',
  '🧑‍💻',
  '🕵️',
  '🧙',
  '🥳',
  '🤖',
  '👑',
  '🎭',
  '🚀',
  '⚡',
  '🌟',
  '🔥',
  '🎲',
  '🎯',
  '🎤',
  '🏆',
  '🧠',
  '🗺️'
];

export function randomAvatar(index: number) {
  return avatarOptions[index % avatarOptions.length];
}
