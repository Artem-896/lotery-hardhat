import { useState } from "react";
import { ethers } from "ethers";

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

const CONTRACT_ABI = [
  "function pay(string memory _item) external payable",
  "function getPaymentsCount() external view returns (uint256)",
  "function owner() external view returns (address)",
];

export default function App() {
  const [account, setAccount] = useState("");
  const [itemName, setItemName] = useState("Підписка на сервіс");
  const [amountEth, setAmountEth] = useState("0.01");
  const [paymentsCount, setPaymentsCount] = useState(0);
  const [status, setStatus] = useState("");

  async function connectWallet() {
    try {
      if (!window.ethereum) {
        setStatus("Встановіть MetaMask у браузері!");
        return;
      }
      const provider = new ethers.BrowserProvider(window.ethereum);
      const accounts = await provider.send("eth_requestAccounts", []);
      setAccount(accounts[0]);
      setStatus("Гаманець підключено");
      await loadPaymentsCount(provider);
    } catch (err) {
      setStatus("Помилка підключення: " + err.message);
    }
  }

  async function loadPaymentsCount(existingProvider) {
    try {
      const provider = existingProvider || new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, provider);
      const count = await contract.getPaymentsCount();
      setPaymentsCount(Number(count));
    } catch (err) {
      setStatus("Помилка читання контракту: " + err.message);
    }
  }

  async function handlePay() {
    try {
      if (!window.ethereum) {
        setStatus("Встановіть MetaMask!");
        return;
      }
      setStatus("Очікування підтвердження в MetaMask...");
      const provider = new ethers.BrowserProvider(window.ethereum);
      const signer = await provider.getSigner();
      const contract = new ethers.Contract(CONTRACT_ADDRESS, CONTRACT_ABI, signer);

      const tx = await contract.pay(itemName, {
        value: ethers.parseEther(amountEth),
      });
      await tx.wait();

      setStatus(`Оплату (${amountEth} ETH) за "${itemName}" успішно проведено!`);
      await loadPaymentsCount(provider);
    } catch (err) {
      setStatus("Помилка: " + (err.reason || err.message));
    }
  }

  return (
    <div style={{ maxWidth: 500, margin: "40px auto", fontFamily: "sans-serif" }}>
      <h1>Оплата в командному проєкті (Blockchain)</h1>

      {!account ? (
        <button onClick={connectWallet} style={{ padding: "10px 16px" }}>
          Підключити MetaMask
        </button>
      ) : (
        <p><strong>Акаунт:</strong> {account}</p>
      )}

      <div style={{ margin: "20px 0", display: "flex", flexDirection: "column", gap: 10 }}>
        <label>
          Назва товару / послуги:
          <input
            type="text"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 4 }}
          />
        </label>

        <label>
          Сума (ETH):
          <input
            type="number"
            step="0.001"
            min="0.001"
            value={amountEth}
            onChange={(e) => setAmountEth(e.target.value)}
            style={{ width: "100%", padding: 8, marginTop: 4 }}
          />
        </label>
      </div>

      <button onClick={handlePay} style={{ padding: "10px 18px", cursor: "pointer" }}>
        Оплатити {amountEth} ETH
      </button>

      <p style={{ marginTop: 16 }}>
        <strong>Всього оплат у блокчейні:</strong> {paymentsCount}
      </p>

      {status && <p style={{ marginTop: 10, color: "#333" }}>{status}</p>}
    </div>
  );
}