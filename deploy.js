const hre = require("hardhat");

async function main() {
  const payment = await hre.ethers.deployContract("ProjectPayment");
  await payment.waitForDeployment();
  console.log("ProjectPayment deployed to:", await payment.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});