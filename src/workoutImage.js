const sharp = require("sharp");
const { WORKOUT_SCHEDULE } = require("./content");

function escapeXml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");
}

async function createWorkoutScheduleImage() {
  const width = 1800;
  const rowHeight = 120;
  const tableStartY = 220;
  const totalHeight = tableStartY + rowHeight * (WORKOUT_SCHEDULE.length + 1) + 80;

  const rowLines = WORKOUT_SCHEDULE.map((item, index) => {
    const y = tableStartY + rowHeight * (index + 1);
    const textY = y - 35;

    return `
      <line x1="90" y1="${y}" x2="${width - 90}" y2="${y}" stroke="#D9D9D9" stroke-width="2" />
      <text x="110" y="${textY}" font-size="38" font-weight="700" fill="#111827">${escapeXml(item.day)}</text>
      <text x="560" y="${textY}" font-size="38" fill="#111827">${escapeXml(item.activity)}</text>
      <text x="1060" y="${textY}" font-size="34" fill="#111827">${escapeXml(item.recommendation)}</text>
    `;
  }).join("");

  const svg = `
    <svg width="${width}" height="${totalHeight}" viewBox="0 0 ${width} ${totalHeight}" xmlns="http://www.w3.org/2000/svg">
      <rect width="100%" height="100%" fill="#FFFFFF" />
      <text x="90" y="95" font-size="50" font-weight="700" fill="#111827">Haftalik Mashg'ulot Jadvali</text>

      <text x="110" y="180" font-size="40" font-weight="700" fill="#374151">Kun</text>
      <text x="560" y="180" font-size="40" font-weight="700" fill="#374151">Mashg'ulot turi</text>
      <text x="1060" y="180" font-size="40" font-weight="700" fill="#374151">Tavsiya</text>

      <line x1="90" y1="${tableStartY}" x2="${width - 90}" y2="${tableStartY}" stroke="#D9D9D9" stroke-width="2" />
      ${rowLines}
    </svg>
  `;

  return sharp(Buffer.from(svg), { density: 220 }).png().toBuffer();
}

module.exports = {
  createWorkoutScheduleImage,
};

