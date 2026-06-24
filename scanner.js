import axios from "axios";

const URL = "https://arweave.net/graphql";

export async function getTransactions(address) {
  const query = {
    query: `
    {
      transactions(owners: ["${address}"], first: 50) {
        edges {
          node {
            id
            owner { address }
            recipient
            block { height }
            fee { ar }
          }
        }
      }
    }
    `
  };

  const res = await axios.post(URL, query);
  return res.data.data.transactions.edges.map(e => e.node);
}
