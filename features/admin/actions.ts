'use server'
import db from "@/lib/db"

export async function getAdmins() {
    const admins = await db.admin.findMany();
    return admins
}

export async function getAdminUser(email: string) {
    const user = await db.admin.findFirst({ where: { email } });
    return user
}

export async function createAdmin(email: string) {
    const admin = await db.admin.findUnique({
        where: { email }
    });

    if (admin) return {
        message: "Admin already exists",
        success: false
    }

    const newAdmin = await db.admin.create({
        data: { email: email.toLowerCase() }
    })

    if (!newAdmin) return {
        message: "Failed to create admin",
        success: false
    }
    return {
        message: "Admin created successfully",
        success: true
    }
}

export const deleteAdmin = async (id: string) => {
    const admin = await db.admin.delete({
        where: { id }
    })
    return admin
}
