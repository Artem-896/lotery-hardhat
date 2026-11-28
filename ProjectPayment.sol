// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

contract ProjectPayment {
    address payable public owner;

    struct Payment {
        address payer;
        uint256 amount;
        string item;
        uint256 timestamp;
    }

    Payment[] public payments;

    event PaymentReceived(address indexed payer, uint256 amount, string item);

    constructor() {
        owner = payable(msg.sender);
    }

    function pay(string memory _item) external payable {
        require(msg.value > 0, "Amount must be greater than 0");

        payments.push(Payment({
            payer: msg.sender,
            amount: msg.value,
            item: _item,
            timestamp: block.timestamp
        }));

        (bool success, ) = owner.call{value: msg.value}("");
        require(success, "Transfer failed");

        emit PaymentReceived(msg.sender, msg.value, _item);
    }

    function getPaymentsCount() external view returns (uint256) {
        return payments.length;
    }
}