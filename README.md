# Test on BASE Sepolia - BSC Testnet with mocked ERC20

## Used `.env`

```
MNEMONIC=
PRIVATE_KEY=<<redacted>>

OTHER_CHAIN_PRIVATE_KEY=<<redacted>>
OTHER_CHAIN_RPC=https://bsc-testnet.drpc.org

#base sepolia
FIRST_CHAIN_EID=40245 
FIRST_CHAIN_ENDPOINT=0x6EDCE65403992e310A62460808c4b910D972f10f
#bnb testnet
OTHER_CHAIN_EID=40102
OTHER_CHAIN_ENDPOINT=0x6EDCE65403992e310A62460808c4b910D972f10f

OFT_NAME=TEST
OFT_SYMBOL=TEST

## If MOCK_ERC20 a mintable token will be deployed and minted along with adapter and oft, otherwise ERC20_ADDRESS will be used for deploy
## ERC20_ADDRESS is also used for adapter test (in both cases)
MOCK_ERC20=true
ERC20_ADDRESS=

# TEST variables
## address of the OFTAdapter on first chain
ADAPTER_ADDRESS=
## address of OFT deployed on second chain
OTHER_ADDRESS=
## test value to transfer (in ETH)
TEST_VALUE=0.000001

```
## Deploy
npx hardhat run ./scripts/deployAndSetup.ts --network base-sepolia
```
First Network: base-sepolia
Deployer: 0x0699DD23d5b90Ef74777B2a0390ef6bABB9d55b4
Deployed contract: "MintableToken", network: base-sepolia, address: 0xEB42E506a49628E2BE365d163A2862AE720f89aA
minted erc20 tokens: 0xfb5dd32063a954fc4bf4f545e98812d45792ed1042fe0a05f0524a0f1aa28825
Deployed contract: "MyOFTAdapter", network: base-sepolia, address: 0xdf17AfDbc69ba58128A16bb4a510EA7B1889dc74
Second Network RPC: https://bsc-testnet.drpc.org
Deployer: 0x0699DD23d5b90Ef74777B2a0390ef6bABB9d55b4
Deployed contract: "MyOFT", network: https://bsc-testnet.drpc.org, address: 0xb06EC4ce262D8dbDc24Fac87479A49A7DC4cFb87
setup tx on first chain: 0x41daf4261e86296564bf69b243a00fc3f023a7749eb5c43abbc0c6fe37c06f14
setup tx on second chain: 0xf832001f1f16135b5a13dd8d0a7e538a8f9235a7f73340a89883c333b2781e92
```

After this, replace in `.env`

```
ADAPTER_ADDRESS=0xdf17AfDbc69ba58128A16bb4a510EA7B1889dc74
OTHER_ADDRESS=0xb06EC4ce262D8dbDc24Fac87479A49A7DC4cFb87
ERC20_ADDRESS=0xEB42E506a49628E2BE365d163A2862AE720f89aA
```

## Test Adapter -> OFT

npx hardhat run ./scripts/runTestAdapterToOft.ts --network base-sepolia

```
oft balance on second chain is 0
Using contract: "MyOFTAdapter", network: base-sepolia, address: 0xdf17AfDbc69ba58128A16bb4a510EA7B1889dc74
sending value 1000000000000 from adapter to oft
approve tx on erc20: 0x6a7502333f063c30e15e6e662263810726821d61212302c8cf40dec7d5aad49b
tx id: 0xd413ad06a7c66aeab4a0bc1a113b0baf3dcd20d57de9209aae5cb902babc5145
waiting 2 minutes for LayerZero to complete the flow
oft balance on second chain now is 1000000000000
test passed
```

## Test OFT -> Adapter

npx hardhat run ./scripts/runTestOftToAdapter.ts --network base-sepolia

```
adapter balance on first chain is 100999999000000000000
Using contract: "MyOFT", network: https://bsc-testnet.drpc.org, address: 0xb06EC4ce262D8dbDc24Fac87479A49A7DC4cFb87
sending value 1000000000000 from oft to adapter
tx id: 0x9ba4b015cff0c35adde532213d6082f393dcd63201c4417901f2cc2a53c23ab1
test completed
```