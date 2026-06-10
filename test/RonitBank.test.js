const { expect } = require('chai');
const hre = require('hardhat');

describe('RonitBank', function () {
  let ronitBank;
  let owner;
  let user1;
  let user2;

  beforeEach(async function () {
    [owner, user1, user2] = await hre.ethers.getSigners();
    const RonitBank = await hre.ethers.getContractFactory('RonitBank');
    ronitBank = await RonitBank.deploy();
  });

  it('Should set the deployer as owner', async function () {
    expect(await ronitBank.owner()).to.equal(owner.address);
  });

  it('Should allow user to deposit ETH', async function () {
    const depositAmount = hre.ethers.parseEther('1.0');
    await ronitBank.connect(user1).deposit({ value: depositAmount });
    expect(await ronitBank.balances(user1.address)).to.equal(depositAmount);
  });

  it('Should reject deposit of 0 ETH', async function () {
    await expect(ronitBank.connect(user1).deposit({ value: 0 })).to.be.revertedWith('Cannot deposit 0 ETH');
  });

  it('Should allow user to withdraw their balance', async function () {
    const depositAmount = hre.ethers.parseEther('1.0');
    await ronitBank.connect(user1).deposit({ value: depositAmount });
    await ronitBank.connect(user1).withdraw(depositAmount);
    expect(await ronitBank.balances(user1.address)).to.equal(0);
  });

  it('Should reject withdraw if balance too low', async function () {
    await expect(ronitBank.connect(user1).withdraw(hre.ethers.parseEther('1.0'))).to.be.revertedWith('Insufficient balance');
  });

  it('Should only allow owner to call emergencyWithdraw', async function () {
    await expect(ronitBank.connect(user1).emergencyWithdraw()).to.be.reverted;
  });

  it('Should emit Deposit event when depositing', async function () {
    const depositAmount = hre.ethers.parseEther('1.0');
    await expect(ronitBank.connect(user1).deposit({ value: depositAmount })).to.emit(ronitBank, 'Deposit').withArgs(user1.address, depositAmount);
  });
});
