using Microsoft.EntityFrameworkCore;
using StudentManagement.Models.Entities;

namespace StudentManagement.Data.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>().HasData(
                new User
                {
                    Id = 1,
                    FullName = "Admin User",
                    Email = "admin@studentmanagement.com",
                    PasswordHash = "Admin@123",
                    Role = "Admin",
                    IsActive = true
                },
                new User
                {
                    Id = 2,
                    FullName = "John Doe",
                    Email = "john@studentmanagement.com",
                    PasswordHash = "Student@123",
                    Role = "Student",
                    IsActive = true
                }
            );
        }
    }
}
