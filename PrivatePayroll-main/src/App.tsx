import { useState } from "react";
import { RelayerSDK } from "@zama-fhe/relayer-sdk";   // ← AICI: importul oficial
import { ethers } from "ethers";

// Adresa contractului tău (o pui tu după deploy)
const CONTRACT_ADDRESS = "0x9fA7c8B3d2F1e8C7aBcDeF1234567890"; // Schimbă aici

// ABI minim pentru funcția addPayment
const ABI = [
  "function addPayment(address recipient, bytes calldata encryptedAmount) external payable"
];

export default function App() {
  const [account, setAccount] = useState("");
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [status, setStatus] = useState("");

  // ← AICI: variabila globală pentru SDK
  let sdk: RelayerSDK;

  // ← AICI: funcția connect exact cum ai cerut
  const connect = async () => {
    if (!window.ethereum) return alert("Instalează MetaMask!");

    const provider = new ethers.BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    setAccount(await signer.getAddress());

    try {
      sdk = await RelayerSDK.create({
        network: "base-sepolia",                    // ← Base Sepolia
        relayerUrl: "https://relayer.zama.ai/v1",   // ← relayer oficial
      });
      console.log("Zama SDK inițializat!", sdk.publicKey);
      setStatus("Wallet + Zama SDK conectate!");
    } catch (error: any) {
      alert(`Eroare Zama SDK: ${error.message}`);
    }
  };

  const sendPrivatePayment = async () => {
    if (!to || !amount || !sdk) return alert("Conectează-te întâi!");

    const wei = ethers.parseEther(amount);

    try {
      // Encryptăm suma cu SDK-ul oficial
      const encrypted = await sdk.encrypt128(wei.toString());

      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ABI, signer);

      setStatus("Trimitere plată privată...");
      const tx = await contract.addPayment(to, encrypted, {
        value: wei,
      });
      await tx.wait();

      setStatus(`Succes! Tx: ${tx.hash.slice(0, 10)}...`);
      setTo("");
      setAmount("");
    } catch (error: any) {
      setStatus(`Eroare: ${error.message}`);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-900 via-black to-black text-white p-8">
      <div className="max-w-4xl mx-auto">
        <div className="flex justify-between items-center mb-12">
          <h1 className="text-6xl font-bold">PrivatePayroll</h1>

          {account ? (
            <div className="bg-green-600 px-6 py-3 rounded-full text-xl">
              {account.slice(0, 6)}...{account.slice(-4)}
            </div>
          ) : (
            <button
              onClick={connect}
              className="bg-purple-600 hover:bg-purple-700 px-8 py-4 rounded-full text-xl font-bold"
            >
              Connect Wallet + Zama SDK
            </button>
          )}
        </div>

        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-10 text-center mb-12">
          <h2 className="text-7xl font-bold mb-4">$12,345.67</h2>
          <p className="text-gray-400 text-xl">Total Payroll (public)</p>
        </div>

        <div className="bg-white/5 backdrop-blur-lg rounded-3xl p-8">
          <h3 className="text-3xl mb-8">Add new private payment</h3>
          <div className="grid md:grid-cols-3 gap-6">
            <input
              placeholder="Recipient 0x..."
              value={to}
              onChange={(e) => setTo(e.target.value)}
              className="bg-white/10 rounded-xl px-6 py-4 placeholder-gray-500 text-lg"
            />
            <input
              placeholder="Amount ETH"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="bg-white/10 rounded-xl px-6 py-4 placeholder-gray-500 text-lg"
            />
            <button
              onClick={sendPrivatePayment}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-xl font-bold text-xl"
            >
              Send Private Payment
            </button>
          </div>

          {status && <p className="mt-8 text-xl text-center">{status}</p>}
        </div>
      </div>
    </div>
  );
}
