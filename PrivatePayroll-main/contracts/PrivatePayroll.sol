// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@zama.ai/fhevm/lib/TFHE.sol";
import "@fhevm/solidity/config/ZamaEthereumConfig.sol";

contract PrivatePayroll is ZamaEthereumConfig {
    address public owner;
    uint256 public totalPayrollWei;

    struct PrivatePayment {
        address recipient;
        euint128 encryptedAmount;
    }

    PrivatePayment[] public payments;

    event PaymentAdded(address indexed recipient, uint256 visibleWei);
    event PayrollExecuted(uint256 totalWei);

    constructor() ZamaEthereumConfig() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function addPayment(
        address recipient,
        bytes calldata encryptedAmount
    ) external payable onlyOwner {
        require(msg.value > 0, "No ETH");
        require(recipient != address(0), "Invalid address");

        payments.push(PrivatePayment({
            recipient: recipient,
            encryptedAmount: euint128.wrap(encryptedAmount)
        }));

        totalPayrollWei += msg.value;
        emit PaymentAdded(recipient, msg.value);
    }

    // ← AICI E FUNCȚIA CORECTĂ CU LINIIL TALE
    function executePayroll() external onlyOwner {
        require(payments.length > 0, "No payments to execute");

        for (uint256 i = 0; i < payments.length; i++) {
            PrivatePayment memory p = payments[i];

            // ← LINIILE TALE OFICIALE ZAMA:
            TFHE.approve(p.encryptedAmount);                    // Permite relayer decrypt
            uint128 amount = p.encryptedAmount.decrypt();       // Decrypt oficial

            payable(p.recipient).transfer(amount);
        }

        emit PayrollExecuted(totalPayrollWei);
        totalPayrollWei = 0;
        delete payments;
    }

    function paymentsCount() external view returns (uint256) {
        return payments.length;
    }
}
