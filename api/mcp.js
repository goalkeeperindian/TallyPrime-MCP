import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { SSEServerTransport } from "@modelcontextprotocol/sdk/server/sse.js";

const server = new Server(
  {
    name: "tally-mcp",
    version: "1.0.0",
  },
  {
    capabilities: {
      tools: {},
    },
  }
);

server.setRequestHandler("tools/list", async () => {
  return {
    tools: [
      {
        name: "get_companies",
        description: "Get companies from Tally",
        inputSchema: {
          type: "object",
          properties: {},
        },
      },
    ],
  };
});

server.setRequestHandler("tools/call", async (request) => {

  if (request.params.name === "get_companies") {

    const xmlRequest = `
<ENVELOPE>
  <HEADER>
    <TALLYREQUEST>Export Data</TALLYREQUEST>
  </HEADER>

  <BODY>
    <EXPORTDATA>
      <REQUESTDESC>
        <REPORTNAME>List of Accounts</REPORTNAME>

        <STATICVARIABLES>
          <SVEXPORTFORMAT>$$SysName:XML</SVEXPORTFORMAT>
        </STATICVARIABLES>

      </REQUESTDESC>
    </EXPORTDATA>
  </BODY>
</ENVELOPE>
`;

    const response = await fetch(
      "https://eaten-chop-expel.ngrok-free.dev",
      {
        method: "POST",
        headers: {
          "Content-Type": "application/xml",
        },
        body: xmlRequest,
      }
    );

    const data = await response.text();

    return {
      content: [
        {
          type: "text",
          text: data,
        },
      ],
    };
  }

  throw new Error("Unknown tool");
});

export default async function handler(req, res) {

  const transport = new SSEServerTransport("/api/mcp", res);

  await server.connect(transport);

}