# DSA Toolkit build file.   make          build the CLI
#                           make run      build and run it
#                           make test     build and run the unit tests
#                           make check    tests under AddressSanitizer + UBSan (finds leaks and overflows)
#                           make clean
CXX      ?= g++
CXXFLAGS ?= -std=c++17 -Wall -Wextra -O2
INCLUDES := -Iinclude

LIB_SRCS := $(filter-out src/main.cpp,$(shell find src -name '*.cpp'))
APP_SRCS := src/main.cpp $(LIB_SRCS)
TEST_SRCS := tests/test_all.cpp $(LIB_SRCS)

.PHONY: all run test check clean
all: build/dsa
build/dsa: $(APP_SRCS) $(shell find include -name '*.h')
	@mkdir -p build
	$(CXX) $(CXXFLAGS) $(INCLUDES) $(APP_SRCS) -o $@

run: build/dsa
	./build/dsa

build/tests: $(TEST_SRCS) $(shell find include -name '*.h')
	@mkdir -p build
	$(CXX) $(CXXFLAGS) $(INCLUDES) $(TEST_SRCS) -o $@

test: build/tests
	./build/tests

check:
	@mkdir -p build
	$(CXX) -std=c++17 -g -fsanitize=address,undefined -fno-omit-frame-pointer $(INCLUDES) $(TEST_SRCS) -o build/tests_asan
	./build/tests_asan

clean:
	rm -rf build
