const { buildModule } = require("@nomicfoundation/hardhat-ignition/modules");

module.exports = buildModule("ArcContracts", (m) => {
  const arcNFT = m.contract("ArcNFT");
  const arcMarketplace = m.contract("ArcMarketplace");
  return { arcNFT, arcMarketplace };
});
