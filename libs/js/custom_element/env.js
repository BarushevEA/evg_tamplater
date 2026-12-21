const path = require("path");

// Resolve csmReg.json path: use QUSI_CSM_REG_PATH env var if set, otherwise
// fall back to monorepo layout (../../../custom_elements/csmReg.json)
const csmRegPath = process.env.QUSI_CSM_REG_PATH || 
  path.join(__dirname, "../../../custom_elements/", "csmReg.json");

exports.csmRegPath = csmRegPath;