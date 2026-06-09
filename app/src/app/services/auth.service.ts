import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { User, DEFAULT_USERS } from '@models/user.model';
import { StorageService } from './storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private currentUserSubject = new BehaviorSubject<User | null>(null);
  public currentUser$: Observable<User | null> = this.currentUserSubject.asObservable();

  constructor(private storage: StorageService) {
    const user = this.storage.getItem<User>('currentUser');
    if (user) {
      this.currentUserSubject.next(user);
    }
  }

  login(username: string, password: string): User | null {
    const user = DEFAULT_USERS.find(
      u => u.username === username && u.password === password
    );
    if (user) {
      const sessionUser = { ...user };
      delete (sessionUser as any).password;
      this.storage.setItem('currentUser', sessionUser);
      this.currentUserSubject.next(sessionUser);
      return sessionUser;
    }
    return null;
  }

  logout(): void {
    this.storage.removeItem('currentUser');
    this.currentUserSubject.next(null);
  }

  isAuthenticated(): boolean {
    return this.currentUserSubject.value !== null;
  }

  getCurrentUser(): User | null {
    return this.currentUserSubject.value;
  }

  changePassword(oldPassword: string, newPassword: string): boolean {
    const currentUser = this.getCurrentUser();
    if (!currentUser) return false;

    const fullUser = DEFAULT_USERS.find(u => u.id === currentUser.id);
    if (!fullUser || fullUser.password !== oldPassword) {
      return false;
    }

    fullUser.password = newPassword;
    return true;
  }
}
