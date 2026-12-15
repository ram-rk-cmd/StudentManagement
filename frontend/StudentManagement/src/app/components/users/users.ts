import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { User } from '../../models/user.model';
import { UserService } from '../../services/user.service';

@Component({
  selector: 'app-users',
  imports: [ReactiveFormsModule],
  templateUrl: './users.html',
  styleUrl: './users.css',
})
export class Users implements OnInit {
  private readonly userService = inject(UserService);
  private readonly fb = inject(FormBuilder);

  protected readonly users = signal<User[]>([]);
  protected readonly loading = signal(false);
  protected readonly submitting = signal(false);
  protected readonly deletingId = signal<number | null>(null);
  protected readonly editingUserId = signal<number | null>(null);
  protected readonly errorMessage = signal<string | null>(null);
  protected readonly successMessage = signal<string | null>(null);

  protected readonly userForm = this.fb.nonNullable.group({
    fullName: ['', [Validators.required]],
    email: ['', [Validators.required, Validators.email]],
    password: ['', [Validators.required, Validators.minLength(6)]],
    role: ['Student', [Validators.required]],
    isActive: [true],
  });

  ngOnInit(): void {
    this.loadUsers();
  }

  loadUsers(): void {
    this.loading.set(true);
    this.errorMessage.set(null);

    this.userService.getUsers().subscribe({
      next: (data) => {
        this.users.set(data);
        this.loading.set(false);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.message || 'Failed to load users. Ensure the API is running.');
        this.loading.set(false);
      },
    });
  }

  startEdit(user: User): void {
    this.editingUserId.set(user.id);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.userForm.controls.password.clearValidators();
    this.userForm.controls.password.updateValueAndValidity();

    this.userForm.patchValue({
      fullName: user.fullName,
      email: user.email,
      password: '',
      role: user.role,
      isActive: user.isActive,
    });
  }

  cancelEdit(): void {
    this.editingUserId.set(null);
    this.userForm.controls.password.setValidators([Validators.required, Validators.minLength(6)]);
    this.userForm.controls.password.updateValueAndValidity();
    this.userForm.reset({ fullName: '', email: '', password: '', role: 'Student', isActive: true });
  }

  onSubmit(): void {
    if (this.userForm.invalid) {
      this.userForm.markAllAsTouched();
      return;
    }

    this.submitting.set(true);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    const editId = this.editingUserId();
    const raw = this.userForm.getRawValue();

    if (editId !== null) {
      this.userService
        .updateUser(editId, {
          fullName: raw.fullName,
          email: raw.email,
          role: raw.role,
          isActive: raw.isActive,
        })
        .subscribe({
          next: (updated) => {
            this.users.update((list) => list.map((u) => (u.id === updated.id ? updated : u)));
            this.cancelEdit();
            this.successMessage.set(`Updated user "${updated.fullName}".`);
            this.submitting.set(false);
          },
          error: (err) => {
            this.errorMessage.set(err?.error?.message || 'Failed to update user.');
            this.submitting.set(false);
          },
        });
      return;
    }

    this.userService
      .createUser({
        fullName: raw.fullName,
        email: raw.email,
        password: raw.password,
        role: raw.role,
      })
      .subscribe({
        next: (created) => {
          this.users.update((list) => [...list, created]);
          this.userForm.reset({ fullName: '', email: '', password: '', role: 'Student', isActive: true });
          this.successMessage.set(`Added user "${created.fullName}".`);
          this.submitting.set(false);
        },
        error: (err) => {
          this.errorMessage.set(err?.error?.message || 'Failed to create user.');
          this.submitting.set(false);
        },
      });
  }

  onDelete(user: User): void {
    this.deletingId.set(user.id);
    this.errorMessage.set(null);
    this.successMessage.set(null);

    this.userService.deleteUser(user.id).subscribe({
      next: () => {
        this.users.update((list) => list.filter((u) => u.id !== user.id));
        if (this.editingUserId() === user.id) {
          this.cancelEdit();
        }
        this.successMessage.set(`Deleted user "${user.fullName}".`);
        this.deletingId.set(null);
      },
      error: (err) => {
        this.errorMessage.set(err?.error?.message || 'Failed to delete user.');
        this.deletingId.set(null);
      },
    });
  }
}
