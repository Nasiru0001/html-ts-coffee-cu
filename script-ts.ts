import {
    createWalletClient,
    createPublicClient,
    custom,
    parseEther,
    formatEther,
    defineChain,
    type WalletClient,
    type PublicClient,
    type Address,
    type Chain,
    type Abi,
} from "viem"
import "viem/window";
import { contractAddress, abi } from "./constant-ts";

// --- Type declarations ---

// declare global {
//     interface Window {
//         ethereum?: any; // eip-1193 provider; use a lib like `viem/window` or `@types/metamask` for stronger typing
//     }
// }

const connectButton = document.getElementById("connect") as HTMLButtonElement;
const fundButton = document.getElementById("fund") as HTMLButtonElement;
const ethAmountInput = document.getElementById("ethAmountInput") as HTMLInputElement;
const balanceButton = document.getElementById("getBalance") as HTMLButtonElement;
const withdrawButton = document.getElementById("withdrawButton") as HTMLButtonElement;

let walletClient: WalletClient;
let publicClient: PublicClient;

console.log('Hey baby Nas   ')

const typedContractAddress = contractAddress as Address;
const typedAbi = abi as Abi;

// --- Functions ---

async function connect(): Promise<void> {
    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum),
        });
        await walletClient.requestAddresses();
        console.log("Hi");
        connectButton.innerHTML = "connected";
    } else {
        connectButton.innerHTML = "Please Install Metamask";
    }
}

async function withdraw(): Promise<void> {
    console.log(`Withdrawing...`);

    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum),
        });

        const [connectedAccount] = await walletClient.requestAddresses();
        console.log(connectedAccount);
        const currentChain = await getCurrentChain(walletClient);

        publicClient = createPublicClient({
            transport: custom(window.ethereum),
        });

        const { request } = await publicClient.simulateContract({
            address: typedContractAddress,
            abi: typedAbi,
            functionName: "withdraw",
            chain: currentChain,
            account: connectedAccount,
        });

        const hash = await walletClient.writeContract(request);
        await publicClient.waitForTransactionReceipt({ hash });
        console.log("Transaction confirmed");
        console.log(hash);
    } else {
        connectButton.innerHTML = "Please Install Metamask";
        console.log("Not owner");
    }
}

async function fund(): Promise<void> {
    const ethAmount = ethAmountInput.value;
    console.log(`Funding with ${ethAmount}`);

    if (typeof window.ethereum !== "undefined") {
        walletClient = createWalletClient({
            transport: custom(window.ethereum),
        });

        const [connectedAccount] = await walletClient.requestAddresses();
        const currentChain = await getCurrentChain(walletClient);

        publicClient = createPublicClient({
            transport: custom(window.ethereum),
        });

        const { request } = await publicClient.simulateContract({
            address: typedContractAddress,
            abi: typedAbi,
            functionName: "fund",
            account: connectedAccount,
            chain: currentChain,
            value: parseEther(ethAmount),
        });

        const hash = await walletClient.writeContract(request);
        await publicClient.waitForTransactionReceipt({ hash });
        console.log("Transaction confirmed");
        console.log(hash);
    } else {
        connectButton.innerHTML = "Please Install Metamask";
    }
}

async function getBalance(): Promise<void> {
    if (typeof window.ethereum !== "undefined") {
        publicClient = createPublicClient({
            transport: custom(window.ethereum),
        });

        const balance = await publicClient.getBalance({
            address: typedContractAddress,
        });

        console.log(formatEther(balance));
        // if you have a display element:
        // document.getElementById("balanceDisplay")!.innerHTML = formatEther(balance);
    }
}

async function getCurrentChain(client: WalletClient): Promise<Chain> {
    const chainId = await client.getChainId();
    const currentChain = defineChain({
        id: chainId,
        name: "Custom Chain",
        nativeCurrency: {
            name: "Ether",
            symbol: "ETH",
            decimals: 18,
        },
        rpcUrls: {
            default: {
                http: ["http://localhost:8545"],
            },
        },
    });
    return currentChain;
}

connectButton.onclick = connect;
fundButton.onclick = fund;
balanceButton.onclick = getBalance;
withdrawButton.onclick = withdraw;