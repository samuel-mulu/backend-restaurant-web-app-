import "dotenv/config";
import type { Model } from "mongoose";
import { connectMongo, closeMongoConnection } from "../config/database";
import { User } from "../modules/auth/user.model";
import { Category } from "../modules/categories/category.model";
import { Item } from "../modules/items/item.model";
import { Inventory } from "../modules/inventory/inventory.model";
import { Order } from "../modules/orders/order.model";
import { Table } from "../modules/tables/table.model";
import { TableNotification } from "../modules/table-notifications/table-notification.model";
import { Expense } from "../modules/expenses/expense.model";
import { Salary } from "../modules/salary/salary.model";
import { Payment } from "../modules/salary/payment.model";
import { Withdrawal } from "../modules/salary/withdrawal.model";
import { Shift } from "../modules/shifts/shifts.model";
import { Audit } from "../modules/audit/audit.model";
import { Notification } from "../modules/notification/notification.model";
import { RestaurantSettings } from "../modules/settings/settings.model";

const models: Array<Model<any>> = [
  User,
  Category,
  Item,
  Inventory,
  Order,
  Table,
  TableNotification,
  Expense,
  Salary,
  Payment,
  Withdrawal,
  Shift,
  Audit,
  Notification,
  RestaurantSettings,
];

/**
 * Creates schema indexes that are missing.
 * Uses createIndexes() (not syncIndexes()) so existing indexes are never dropped.
 */
async function ensureIndexes() {
  await connectMongo();

  console.log("Creating missing MongoDB indexes (non-destructive)...");
  for (const model of models) {
    await model.createIndexes();
    console.log(`  ${model.collection.name}: ok`);
  }
  console.log("Index creation complete.");

  await closeMongoConnection();
  process.exit(0);
}

ensureIndexes().catch(async (error) => {
  console.error(
    "Index creation failed:",
    error instanceof Error ? error.message : error
  );
  try {
    await closeMongoConnection();
  } catch {
    // ignore close errors after failure
  }
  process.exit(1);
});
