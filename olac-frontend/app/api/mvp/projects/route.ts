import { NextRequest, NextResponse } from 'next/server';
import { projectsDB } from '@/lib/mockStore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { name, description, plan, ownerAddress, packages } = body;

    console.log("[OLAC] create_project called", {
      name,
      description,
      plan,
      ownerAddress,
      packages,
    });

    // Mock project ID ve API key oluştur
    const projectId = `proj_${Date.now()}_${Math.random().toString(36).substring(7)}`;
    const apiKey = `olk_${plan === "enterprise" ? "live" : "test"}_${Math.random().toString(36).substring(2, 15)}`;

    // Projeyi mock store'a ekle (liste için)
    // Not: ownerAddress wallet address, ama liste için username kullanıyoruz
    // Bu MVP için basit bir mapping yapıyoruz
    const newProject = {
      id: projectId,
      name: name.trim(),
      owner: "user", // MVP: Her zaman "user" olarak kaydediyoruz, gerçek implementasyonda ownerAddress'den username'e mapping yapılacak
      smartAccount: "0x" + Math.random().toString(16).substring(2, 42),
      createdAt: new Date().toISOString(),
      status: 'active' as const,
    };
    projectsDB.push(newProject);

    return NextResponse.json({
      projectId,
      apiKey,
      plan: plan || "free",
      packages: packages || ["node-sdk"],
      name,
      description,
      ownerAddress,
      project: newProject, // Liste için
    });
  } catch (error: any) {
    console.error("Create project error:", error);
    return NextResponse.json(
      { error: error.message || "Proje oluşturulamadı" },
      { status: 500 }
    );
  }
}
