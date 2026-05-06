import { createClient, chains } from "genlayer-js";

const CHAIN = chains.testnetBradbury;

let _readClient = null;
let _writeClient = null;
let _connectedAddress = null;

export function getReadClient() {
  if (!_readClient) _readClient = createClient({ chain: CHAIN });
  return _readClient;
}

export function getWriteClient() {
  if (!_writeClient) throw new Error("Wallet not connected");
  return _writeClient;
}

export function getConnectedAddress() { return _connectedAddress; }
export function isConnected() { return !!_connectedAddress; }

export async function connectWallet() {
  if (!window.ethereum) throw new Error("No wallet detected. Please install a Web3 wallet.");

  try {
    await window.ethereum.request({
      method: "wallet_addEthereumChain",
      params: [{
        chainId: "0x107D",  // 4221 in hex = Bradbury chainId
        chainName: "GenLayer Bradbury Testnet",
        nativeCurrency: { name: "GEN", symbol: "GEN", decimals: 18 },
        rpcUrls: ["https://rpc-bradbury.genlayer.com"],
        blockExplorerUrls: ["https://explorer-bradbury.genlayer.com"],
      }],
    });
  } catch { /* continue even if add fails */ }

  const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
  if (!accounts?.length) throw new Error("No accounts found in wallet");

  _connectedAddress = accounts[0];
  _writeClient = createClient({ chain: CHAIN, provider: window.ethereum, account: _connectedAddress });

  window.ethereum.on("accountsChanged", (newAccounts) => {
    if (!newAccounts.length) {
      disconnect();
      window.dispatchEvent(new Event("wallet:disconnected"));
    } else {
      _connectedAddress = newAccounts[0];
      _writeClient = createClient({ chain: CHAIN, provider: window.ethereum, account: _connectedAddress });
      window.dispatchEvent(new CustomEvent("wallet:changed", { detail: newAccounts[0] }));
    }
  });

  return _connectedAddress;
}

export function disconnect() {
  _writeClient = null;
  _connectedAddress = null;
}
