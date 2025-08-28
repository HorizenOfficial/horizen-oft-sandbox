import hre from "hardhat";


async function deployAndSetup()  {

  const deployer = (await hre.ethers.getSigners())[0]

  console.log(`First Network: ${hre.network.name}`)
  console.log(`Deployer: ${deployer.address}`)

  let erc20Address;
  if(process.env.MOCK_ERC20 == "true") {

    //deploy erc20 on first chain
    const ERC20 = await hre.ethers.getContractFactory("MintableToken");
    const erc20 = await ERC20.deploy();
    console.log(`Deployed contract: "MintableToken", network: ${hre.network.name}, address: ${erc20.address}`)
    erc20Address = erc20.address;
    //mint erc20
    let mintTx = await erc20.mint(hre.ethers.utils.parseEther("100"));
    await mintTx.wait();
    console.log(`minted erc20 tokens: ${mintTx.hash}`);

  } else {
    erc20Address = process.env.ERC20_ADDRESS;
  }

  //deploy adapter
  const OFTAdapter = await hre.ethers.getContractFactory("MyOFTAdapter");
  const adapter = await OFTAdapter.deploy(erc20Address, process.env.FIRST_CHAIN_ENDPOINT, deployer.address)

  console.log(`Deployed contract: "MyOFTAdapter", network: ${hre.network.name}, address: ${adapter.address}`)

  //deploy on second
  const secondChain = new hre.ethers.providers.JsonRpcProvider(process.env.OTHER_CHAIN_RPC);
  const secondDeployer = new hre.ethers.Wallet(process.env.OTHER_CHAIN_PRIVATE_KEY, secondChain);

  console.log(`Second Network RPC: ${process.env.OTHER_CHAIN_RPC}`)
  console.log(`Deployer: ${secondDeployer.address}`)

  const OFT = await hre.ethers.getContractFactory("MyOFT");
  const oft = await OFT.connect(secondDeployer).deploy(process.env.OFT_NAME, process.env.OFT_SYMBOL, process.env.OTHER_CHAIN_ENDPOINT, secondDeployer.address);

  console.log(`Deployed contract: "MyOFT", network: ${process.env.OTHER_CHAIN_RPC}, address: ${oft.address}`)
  
  //set peers on first
  let tx1 = await adapter.connect(deployer).setPeer(process.env.OTHER_CHAIN_EID, hre.ethers.utils.zeroPad(oft.address, 32))
  console.log(`setup tx on first chain: ${tx1.hash}`)

  //set peers on second
  let tx2 = await oft.connect(secondDeployer).setPeer(process.env.FIRST_CHAIN_EID, hre.ethers.utils.zeroPad(adapter.address, 32))
  console.log(`setup tx on second chain: ${tx2.hash}`)
}

deployAndSetup()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
