import express from "express";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";

const app = express();

app.use(express.json());

const server = new McpServer({
    name: "tally-mcp",
    version: "1.0.0",
});

server.tool(
    "get_companies",
    "Get companies from Tally",
    {},
    async () => {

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
            "https://scalded-linoleum-reflex.ngrok-free.dev",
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
);

app.post("/api/mcp", async (req, res) => {

    const transport = new StreamableHTTPServerTransport({
        sessionIdGenerator: undefined,
    });

    res.on("close", () => {
        transport.close();
    });

    await server.connect(transport);

    await transport.handleRequest(req, res, req.body);
});

const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
    console.log("MCP Server running");
});