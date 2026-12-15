using System;
using System.Collections.Generic;
using System.Text;

using StudentManagement.Business.Business.DTOs;
using StudentManagement.Business.Business.Interfaces;
using StudentManagement.Data.Data.Interfaces;
using StudentManagement.Models.Entities;

namespace StudentManagement.Business.Business.Services
{
    public class UserService : IUserService
    {
        private readonly IUserRepository _userRepository;

        public UserService(IUserRepository userRepository)
        {
            _userRepository = userRepository;
        }

        public async Task<List<UserDto>> GetAllUsersAsync()
        {
            var users = await _userRepository.GetAllAsync();

            return users.Select(MapToDto).ToList();
        }

        public async Task<UserDto> CreateUserAsync(CreateUserDto dto)
        {
            if (await _userRepository.EmailExistsAsync(dto.Email))
            {
                throw new InvalidOperationException("A user with this email already exists.");
            }

            var user = new User
            {
                FullName = dto.FullName,
                Email = dto.Email,
                PasswordHash = dto.Password,
                Role = dto.Role,
                IsActive = true
            };

            var created = await _userRepository.AddAsync(user);
            return MapToDto(created);
        }

        public async Task<UserDto?> UpdateUserAsync(int id, UpdateUserDto dto)
        {
            var user = await _userRepository.GetByIdAsync(id);
            if (user is null)
            {
                return null;
            }

            if (await _userRepository.EmailExistsForOtherUserAsync(id, dto.Email))
            {
                throw new InvalidOperationException("A user with this email already exists.");
            }

            user.FullName = dto.FullName;
            user.Email = dto.Email;
            user.Role = dto.Role;
            user.IsActive = dto.IsActive;

            var updated = await _userRepository.UpdateAsync(user);
            return MapToDto(updated);
        }

        public async Task<bool> DeleteUserAsync(int id)
        {
            var user = await _userRepository.GetByIdAsync(id);
            if (user is null)
            {
                return false;
            }

            await _userRepository.DeleteAsync(user);
            return true;
        }

        private static UserDto MapToDto(User user) => new()
        {
            Id = user.Id,
            FullName = user.FullName,
            Email = user.Email,
            Role = user.Role,
            IsActive = user.IsActive
        };
    }
}
