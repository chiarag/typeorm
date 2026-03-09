import { Column, Entity, PrimaryGeneratedColumn } from "../../../../src"

@Entity()
export class Item {
    @PrimaryGeneratedColumn()
    id: number

    @Column({ type: "jsonb" })
    data: unknown
}
