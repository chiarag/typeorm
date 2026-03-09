import { expect } from "chai"
import type { DataSource } from "../../../src"
import { JsonContains } from "../../../src"
import {
    closeTestingConnections,
    createTestingConnections,
    reloadTestingDatabases,
} from "../../utils/test-utils"
import { Item } from "./entity/Item"

describe("github issues > #11800 JsonContains should accept arrays", () => {
    let dataSources: DataSource[]

    before(async () => {
        dataSources = await createTestingConnections({
            entities: [Item],
            enabledDrivers: ["postgres"],
            schemaCreate: true,
            dropSchema: true,
        })
    })

    beforeEach(() => reloadTestingDatabases(dataSources))
    after(() => closeTestingConnections(dataSources))

    it("should find items where jsonb column contains an array", async () => {
        await Promise.all(
            dataSources.map(async (dataSource) => {
                const repo = dataSource.getRepository(Item)

                const item1 = new Item()
                item1.data = [{ id: "connection_id", value: "1" }]

                const item2 = new Item()
                item2.data = [{ id: "other_id", value: "2" }]

                const item3 = new Item()
                item3.data = { id: "connection_id", value: "1" }

                await repo.save([item1, item2, item3])

                // Query with an array value — this previously required `as any`
                const results = await repo.find({
                    where: {
                        data: JsonContains([
                            { id: "connection_id", value: "1" },
                        ]),
                    },
                })

                expect(results).to.have.length(1)
                expect(results[0].id).to.eq(item1.id)
            }),
        )
    })

    it("should still find items where jsonb column contains an object", async () => {
        await Promise.all(
            dataSources.map(async (dataSource) => {
                const repo = dataSource.getRepository(Item)

                const item1 = new Item()
                item1.data = { foo: "bar", extra: "ignored" }

                const item2 = new Item()
                item2.data = { foo: "baz" }

                await repo.save([item1, item2])

                const results = await repo.find({
                    where: {
                        data: JsonContains({ foo: "bar" }),
                    },
                })

                expect(results).to.have.length(1)
                expect(results[0].id).to.eq(item1.id)
            }),
        )
    })
})
