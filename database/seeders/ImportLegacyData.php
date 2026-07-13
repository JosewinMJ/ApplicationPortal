<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Carbon\Carbon;

class ImportLegacyData extends Seeder
{
    public function run()
    {
        Schema::disableForeignKeyConstraints();

        // 1. Clear existing data (except admin)
        DB::table('users')->where('email', '!=', 'admin@nursesgroup.co.uk')->delete();
        DB::table('user_profiles')->delete();
        DB::table('applications')->delete();
        DB::table('interviews')->delete();
        DB::table('questions')->delete();

        // 2. Import Users
        try {
            $legacyUsers = DB::select("SELECT * FROM care_portal.users");
            foreach ($legacyUsers as $u) {
                if ($u->email === 'admin@nursesgroup.co.uk') continue;

                DB::table('users')->updateOrInsert(
                    ['email' => $u->email],
                    [
                        'name' => $u->full_name ?? 'Legacy User',
                        'password' => $u->password_hash ?? bcrypt('password'),
                        'role' => $u->role ?? 'Applicant',
                        'created_at' => now(),
                        'updated_at' => now(),
                    ]
                );
            }
        } catch (\Exception $e) {
            $this->command->error("Could not import users: " . $e->getMessage());
        }

        // 3. Import User Profiles
        try {
            $legacyProfiles = DB::select("SELECT * FROM care_portal.user_profiles");
            foreach ($legacyProfiles as $p) {
                $user = DB::table('users')->where('email', $p->email)->first();
                if ($user) {
                    DB::table('user_profiles')->updateOrInsert(
                        ['user_id' => $user->id],
                        [
                            'email' => $p->email,
                            'phone' => $p->phone ?? '',
                            'address' => $p->address ?? '',
                            'nationality' => $p->nationality ?? '',
                            'country' => $p->country ?? '',
                            'degree' => $p->degree ?? null,
                            'university' => $p->university ?? null,
                            'specialty' => $p->specialty ?? null,
                            'experience' => $p->experience ?? null,
                            'nmc_pin' => $p->nmc_pin ?? null,
                            'dbs_number' => $p->dbs_number ?? null,
                            'training_expiry' => $p->training_expiry ?? null,
                            'share_code' => $p->share_code ?? null,
                            'visa_type' => $p->visa_type ?? null,
                            'gender' => $p->gender ?? null,
                            'dob' => $p->dob ?? null,
                            'created_at' => now(),
                            'updated_at' => now(),
                        ]
                    );
                }
            }
        } catch (\Exception $e) {
            $this->command->error("Could not import profiles: " . $e->getMessage());
        }

        // 4. Import Applications
        try {
            $legacyApps = DB::select("SELECT * FROM care_portal.applications");
            foreach ($legacyApps as $a) {
                DB::table('applications')->updateOrInsert(
                    ['id' => $a->id],
                    [
                        'name' => $a->name,
                        'role' => $a->role,
                        'phone' => $a->phone,
                        'email' => $a->email,
                        'address' => $a->address,
                        'nationality' => $a->nationality,
                        'degree' => $a->degree,
                        'university' => $a->university,
                        'country' => $a->country,
                        'experience' => $a->experience,
                        'specialty' => $a->specialty,
                        'workplace' => $a->workplace,
                        'shift' => $a->shift,
                        'availability' => $a->availability,
                        'status' => $a->status,
                        'documents_json' => $a->documents_json ?? '{}',
                        'nmc_pin' => $a->nmc_pin,
                        'dbs_number' => $a->dbs_number,
                        'training_expiry' => $a->training_expiry,
                        'share_code' => $a->share_code,
                        'visa_type' => $a->visa_type,
                        'applied_date' => $a->applied_date ? Carbon::parse($a->applied_date) : now(),
                        'created_at' => $a->applied_date ? Carbon::parse($a->applied_date) : now(),
                        'updated_at' => $a->applied_date ? Carbon::parse($a->applied_date) : now(),
                    ]
                );
            }
        } catch (\Exception $e) {
            $this->command->error("Could not import applications: " . $e->getMessage());
        }

        // 5. Import Interviews
        try {
            $legacyInterviews = DB::select("SELECT * FROM care_portal.interviews");
            foreach ($legacyInterviews as $i) {
                DB::table('interviews')->updateOrInsert(
                    ['id' => $i->id],
                    [
                        'application_id' => $i->application_id,
                        'applicant_email' => $i->applicant_email,
                        'applicant_name' => $i->applicant_name,
                        'scheduled_date' => $i->scheduled_date ? Carbon::parse($i->scheduled_date) : now(),
                        'round_number' => $i->round_number ?? 1,
                        'interviewer' => $i->interviewer ?? null,
                        'meeting_link' => $i->meeting_link ?? null,
                        'status' => $i->status ?? 'Scheduled',
                        'outcome' => $i->outcome ?? null,
                        'notes' => $i->notes ?? null,
                        'created_at' => $i->created_at ? Carbon::parse($i->created_at) : now(),
                        'updated_at' => $i->created_at ? Carbon::parse($i->created_at) : now(),
                    ]
                );
            }
        } catch (\Exception $e) {
            $this->command->error("Could not import interviews: " . $e->getMessage());
        }

        Schema::enableForeignKeyConstraints();
    }
}
